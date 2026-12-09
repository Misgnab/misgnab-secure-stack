CREATE TYPE public.app_role AS ENUM ('admin');
CREATE TABLE public.owner_access (email text PRIMARY KEY);
GRANT ALL ON public.owner_access TO service_role;
ALTER TABLE public.owner_access ENABLE ROW LEVEL SECURITY;
INSERT INTO public.owner_access(email) VALUES ('gebrumisgna@gmail.com');
CREATE TABLE public.user_roles (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE, role public.app_role NOT NULL, UNIQUE(user_id, role));
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY read_own_role ON public.user_roles FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE FUNCTION public.has_role(_user_id uuid, _role public.app_role) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$ SELECT EXISTS(SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role) $$;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;
CREATE FUNCTION public.sync_portfolio_owner() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$ BEGIN
IF NEW.email_confirmed_at IS NOT NULL AND EXISTS(SELECT 1 FROM public.owner_access WHERE email = lower(NEW.email)) THEN
INSERT INTO public.user_roles(user_id, role) VALUES (NEW.id, 'admin') ON CONFLICT DO NOTHING;
ELSE DELETE FROM public.user_roles WHERE user_id = NEW.id AND role = 'admin'; END IF;
RETURN NEW; END $$;
REVOKE ALL ON FUNCTION public.sync_portfolio_owner() FROM public, anon, authenticated;
CREATE TRIGGER sync_portfolio_owner AFTER INSERT OR UPDATE OF email, email_confirmed_at ON auth.users FOR EACH ROW EXECUTE FUNCTION public.sync_portfolio_owner();
INSERT INTO public.user_roles(user_id,role) SELECT id,'admin' FROM auth.users WHERE email_confirmed_at IS NOT NULL AND lower(email) IN (SELECT email FROM public.owner_access) ON CONFLICT DO NOTHING;
CREATE TABLE public.projects (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), title text NOT NULL CHECK(length(trim(title)) BETWEEN 1 AND 160), category text NOT NULL CHECK(category IN ('Full Stack','DevSecOps')), summary text NOT NULL CHECK(length(trim(summary)) BETWEEN 1 AND 4000), security_highlight text NOT NULL DEFAULT '' CHECK(length(security_highlight)<=1000), stack text[] NOT NULL DEFAULT '{}', published boolean NOT NULL DEFAULT false, created_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.projects TO anon;
GRANT SELECT,INSERT,UPDATE,DELETE ON public.projects TO authenticated;
GRANT ALL ON public.projects TO service_role;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
CREATE POLICY published_projects ON public.projects FOR SELECT TO anon,authenticated USING(published);
CREATE POLICY owner_projects ON public.projects FOR ALL TO authenticated USING(public.has_role(auth.uid(),'admin')) WITH CHECK(public.has_role(auth.uid(),'admin'));
CREATE TABLE public.project_media (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE, path text NOT NULL UNIQUE, mime_type text NOT NULL CHECK(mime_type IN ('image/jpeg','image/png','image/webp','image/gif','video/mp4','video/webm','video/quicktime')), name text NOT NULL CHECK(length(name) BETWEEN 1 AND 255), created_at timestamptz NOT NULL DEFAULT now(), CHECK(split_part(path,'/',1)=project_id::text));
GRANT SELECT ON public.project_media TO anon;
GRANT SELECT,INSERT,UPDATE,DELETE ON public.project_media TO authenticated;
GRANT ALL ON public.project_media TO service_role;
ALTER TABLE public.project_media ENABLE ROW LEVEL SECURITY;
CREATE POLICY published_media ON public.project_media FOR SELECT TO anon,authenticated USING(EXISTS(SELECT 1 FROM public.projects WHERE id=project_id AND published));
CREATE POLICY owner_media ON public.project_media FOR ALL TO authenticated USING(public.has_role(auth.uid(),'admin')) WITH CHECK(public.has_role(auth.uid(),'admin'));
CREATE POLICY owner_storage ON storage.objects FOR ALL TO authenticated USING(bucket_id='project-media' AND public.has_role(auth.uid(),'admin')) WITH CHECK(bucket_id='project-media' AND public.has_role(auth.uid(),'admin') AND EXISTS(SELECT 1 FROM public.projects WHERE id::text=split_part(name,'/',1)));
CREATE POLICY published_storage ON storage.objects FOR SELECT TO anon,authenticated USING(bucket_id='project-media' AND EXISTS(SELECT 1 FROM public.project_media m JOIN public.projects p ON p.id=m.project_id WHERE m.path=storage.objects.name AND p.published));
INSERT INTO public.projects(title,category,summary,security_highlight,stack,published) VALUES
('SentinelCI — Hardened Delivery Pipeline','DevSecOps','Automated CI/CD template enforcing container vulnerability scanning, signed artifacts, and policy-as-code checks before release.','Blocked critical CVEs pre-merge and cut release verification time by 60%.',ARRAY['GitHub Actions','Trivy','Cosign','Docker','OPA'],true),
('CloudGuard — Multi-Tenant SaaS Platform','Full Stack','Full-stack operations dashboard with role-based access control, audit trails, and real-time service health telemetry.','Row-level tenant isolation, short-lived JWT rotation, and full audit logging.',ARRAY['React','TypeScript','Node.js','PostgreSQL','Redis'],true),
('Zero-Trust Kubernetes Infrastructure','DevSecOps','Terraform-provisioned cluster blueprint with network policies, encrypted secrets management, and automated TLS.','Default-deny pod networking and automated certificate rotation.',ARRAY['Terraform','Kubernetes','Vault','Nginx Ingress','Prometheus'],true),
('FinFlow — High-Integrity Transaction API','Full Stack','Idempotent ledger and payment workflow service designed for strict consistency, observability, and rate-limited public endpoints.','Strict schema validation, HMAC webhook verification, and encrypted PII storage.',ARRAY['TypeScript','PostgreSQL','Docker','OpenTelemetry','Node.js'],true);