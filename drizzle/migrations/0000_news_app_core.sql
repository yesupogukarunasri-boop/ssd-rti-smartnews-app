CREATE TYPE public.app_role AS ENUM ('admin','reporter','user');

CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role public.app_role NOT NULL,
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;

CREATE POLICY "Users read own roles" ON public.user_roles FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.has_role(auth.uid(),'admin'));

CREATE TABLE public.reporters (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid UNIQUE NOT NULL,
  reporter_code text UNIQUE,
  name text NOT NULL,
  mobile text NOT NULL DEFAULT '',
  email text NOT NULL DEFAULT '',
  address text NOT NULL DEFAULT '',
  district_state text NOT NULL DEFAULT '',
  experience text NOT NULL DEFAULT '',
  photo_url text NOT NULL DEFAULT '',
  reason text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
  enabled boolean NOT NULL DEFAULT true,
  approved_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX reporters_status_idx ON public.reporters(status);
GRANT SELECT, UPDATE, DELETE ON public.reporters TO authenticated;
GRANT ALL ON public.reporters TO service_role;
ALTER TABLE public.reporters ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own or admin read reporters" ON public.reporters FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.has_role(auth.uid(),'admin'));
CREATE POLICY "Admins update reporters" ON public.reporters FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE POLICY "Admins delete reporters" ON public.reporters FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(),'admin'));

CREATE OR REPLACE FUNCTION public.is_active_reporter(_user_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.reporters WHERE user_id = _user_id AND status = 'approved' AND enabled)
$$;

-- Reporter may set their own photo only
CREATE OR REPLACE FUNCTION public.set_my_reporter_photo(_url text)
RETURNS void LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  UPDATE public.reporters SET photo_url = _url WHERE user_id = auth.uid();
$$;
REVOKE EXECUTE ON FUNCTION public.set_my_reporter_photo(text) FROM anon, public;
GRANT EXECUTE ON FUNCTION public.set_my_reporter_photo(text) TO authenticated;

-- Admin approve assigns next reporter code
CREATE OR REPLACE FUNCTION public.approve_reporter(_id uuid)
RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE code text; uid uuid;
BEGIN
  IF NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Not allowed'; END IF;
  SELECT reporter_code, user_id INTO code, uid FROM public.reporters WHERE id = _id;
  IF uid IS NULL THEN RAISE EXCEPTION 'Reporter not found'; END IF;
  IF code IS NULL THEN
    SELECT 'REP' || (COALESCE(MAX(NULLIF(regexp_replace(reporter_code,'\D','','g'),'')::int),1000) + 1)
      INTO code FROM public.reporters;
  END IF;
  UPDATE public.reporters SET status='approved', enabled=true, reporter_code=code, approved_at=now() WHERE id=_id;
  INSERT INTO public.user_roles(user_id, role) VALUES (uid,'reporter') ON CONFLICT DO NOTHING;
  RETURN code;
END $$;
REVOKE EXECUTE ON FUNCTION public.approve_reporter(uuid) FROM anon, public;
GRANT EXECUTE ON FUNCTION public.approve_reporter(uuid) TO authenticated;

-- First admin bootstrap: only works while no admin exists
CREATE OR REPLACE FUNCTION public.claim_first_admin()
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NULL THEN RETURN false; END IF;
  IF EXISTS (SELECT 1 FROM public.user_roles WHERE role='admin') THEN RETURN false; END IF;
  INSERT INTO public.user_roles(user_id, role) VALUES (auth.uid(),'admin');
  RETURN true;
END $$;
REVOKE EXECUTE ON FUNCTION public.claim_first_admin() FROM anon, public;
GRANT EXECUTE ON FUNCTION public.claim_first_admin() TO authenticated;

CREATE OR REPLACE FUNCTION public.admin_exists()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE role='admin')
$$;
GRANT EXECUTE ON FUNCTION public.admin_exists() TO anon, authenticated;

-- Signup: create reporter application from signup details
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE m jsonb := COALESCE(NEW.raw_user_meta_data, '{}'::jsonb);
BEGIN
  INSERT INTO public.user_roles(user_id, role) VALUES (NEW.id,'user') ON CONFLICT DO NOTHING;
  IF m->>'account_type' = 'reporter' THEN
    INSERT INTO public.reporters(user_id, name, mobile, email, address, district_state, experience, reason)
    VALUES (NEW.id, left(COALESCE(m->>'name',''),120), left(COALESCE(m->>'mobile',''),20), COALESCE(NEW.email,''),
            left(COALESCE(m->>'address',''),500), left(COALESCE(m->>'district_state',''),200),
            left(COALESCE(m->>'experience',''),500), left(COALESCE(m->>'reason',''),1000))
    ON CONFLICT (user_id) DO NOTHING;
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

CREATE TABLE public.news (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL,
  category text NOT NULL,
  image_url text NOT NULL DEFAULT '',
  reporter_name text NOT NULL DEFAULT '',
  reporter_code text NOT NULL DEFAULT '',
  author_id uuid,
  location text NOT NULL DEFAULT '',
  views bigint NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX news_status_created_idx ON public.news(status, created_at DESC);
CREATE INDEX news_author_idx ON public.news(author_id);
GRANT SELECT ON public.news TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.news TO authenticated;
GRANT ALL ON public.news TO service_role;
ALTER TABLE public.news ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone reads approved news" ON public.news FOR SELECT TO anon, authenticated
  USING (status = 'approved');
CREATE POLICY "Authors and admins read all own" ON public.news FOR SELECT TO authenticated
  USING (author_id = auth.uid() OR public.has_role(auth.uid(),'admin'));
CREATE POLICY "Active reporters submit pending news" ON public.news FOR INSERT TO authenticated
  WITH CHECK (author_id = auth.uid() AND status = 'pending' AND views = 0
              AND (public.is_active_reporter(auth.uid()) OR public.has_role(auth.uid(),'admin')));
CREATE POLICY "Admins update news" ON public.news FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE POLICY "Admins delete news" ON public.news FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(),'admin'));

CREATE OR REPLACE FUNCTION public.increment_news_views(_id uuid)
RETURNS void LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  UPDATE public.news SET views = views + 1 WHERE id = _id AND status = 'approved';
$$;
GRANT EXECUTE ON FUNCTION public.increment_news_views(uuid) TO anon, authenticated;

CREATE TABLE public.ads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  image_url text NOT NULL DEFAULT '',
  type text NOT NULL DEFAULT 'Banner',
  link text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.ads TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.ads TO authenticated;
GRANT ALL ON public.ads TO service_role;
ALTER TABLE public.ads ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone reads ads" ON public.ads FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Admins insert ads" ON public.ads FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE POLICY "Admins update ads" ON public.ads FOR UPDATE TO authenticated USING (public.has_role(auth.uid(),'admin'));
CREATE POLICY "Admins delete ads" ON public.ads FOR DELETE TO authenticated USING (public.has_role(auth.uid(),'admin'));

INSERT INTO public.news (title, description, category, image_url, reporter_name, reporter_code, location, views, status, created_at) VALUES
('రాష్ట్రంలో కొత్త సంక్షేమ పథకాలు ప్రారంభించిన ముఖ్యమంత్రి','పేద ప్రజల కోసం ప్రభుత్వం కొత్తగా ప్రవేశపెట్టిన సంక్షేమ పథకాలు నేటి నుండి అమలులోకి రానున్నాయి. ఈ పథకాల వల్ల లక్షలాది కుటుంబాలకు లబ్ది చేకూరనుంది.','రాజకీయాలు','/images/news_politics.jpg','రామకృష్ణ','REP123','హైదరాబాద్',12500,'approved',now() - interval '30 minutes'),
('అత్యాధునిక ఫీచర్లతో మార్కెట్లోకి కొత్త స్మార్ట్‌ఫోన్','ప్రముఖ మొబైల్ తయారీ సంస్థ తన లేటెస్ట్ స్మార్ట్‌ఫోన్‌ను భారత మార్కెట్లో విడుదల చేసింది. ఇందులో అద్భుతమైన కెమెరా, ఫాస్ట్ ఛార్జింగ్ సపోర్ట్ ఉన్నాయి.','టెక్నాలజీ','/images/news_tech.jpg','సాయి కుమార్','REP124','బెంగళూరు',8400,'approved',now() - interval '2 hours'),
('ఉత్కంఠభరిత మ్యాచ్‌లో టీమిండియా ఘన విజయం','చివరి బంతి వరకు ఉత్కంఠగా సాగిన మ్యాచ్‌లో భారత జట్టు అద్భుతమైన విజయాన్ని నమోదు చేసింది. విరాట్ కోహ్లీ అద్భుతమైన సెంచరీతో జట్టును గెలిపించాడు.','క్రీడలు','/images/news_sports.jpg','వెంకట్','REP125','ముంబై',45000,'approved',now() - interval '5 hours'),
('స్టాక్ మార్కెట్లో భారీ లాభాలు, సెన్సెక్స్ రికార్డ్','ఈరోజు స్టాక్ మార్కెట్లు భారీ లాభాలతో ముగిశాయి. సెన్సెక్స్ 1000 పాయింట్ల లాభంతో సరికొత్త రికార్డును సృష్టించింది. మదుపరులు ఆనందం వ్యక్తం చేస్తున్నారు.','వ్యాపారం','/images/news_business.jpg','లక్ష్మి','REP126','ముంబై',12000,'approved',now() - interval '24 hours');