import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import toast from "react-hot-toast";
import { Building2, Globe, Mail, Save, RotateCcw, Wallet } from "lucide-react";
import api from "../utils/api.js";
import { fetchPublicSettings } from "../redux/slices/settingsSlice.js";
import { PageHeader } from "../components/ui/PageHeader.jsx";
import { Card, CardHeader } from "../components/ui/Card.jsx";
import { Input, Field, fieldBase } from "../components/ui/Input.jsx";
import { Button } from "../components/ui/Button.jsx";
import { Spinner } from "../components/ui/Spinner.jsx";

const EMPTY_FORM = {
  schoolName: "",
  tagline: "",
  about: "",
  email: "",
  phone: "",
  address: "",
  logo: "",
  currency: "USD",
  mobileMoneyOperatorsText: "",
  facebook: "",
  instagram: "",
  whatsapp: "",
};

function mapSettingsToForm(s = {}) {
  return {
    schoolName: s.schoolName || "",
    tagline: s.tagline || "",
    about: s.about || "",
    email: s.email || "",
    phone: s.phone || "",
    address: s.address || "",
    logo: s.logo || "",
    currency: s.currency || "USD",
    mobileMoneyOperatorsText: Array.isArray(s.mobileMoneyOperators)
      ? s.mobileMoneyOperators.join(", ")
      : "",
    facebook: s.socials?.facebook || "",
    instagram: s.socials?.instagram || "",
    whatsapp: s.socials?.whatsapp || "",
  };
}

export default function AdminSettingsPage() {
  const dispatch = useDispatch();
  const [form, setForm] = useState(EMPTY_FORM);
  const [initialForm, setInitialForm] = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const { data } = await api.get("/settings/admin");
        if (!active) return;
        const mapped = mapSettingsToForm(data.settings);
        setForm(mapped);
        setInitialForm(mapped);
      } catch (err) {
        if (active) {
          toast.error(err.response?.data?.message || "Failed to load settings");
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const updateField = (key) => (e) => {
    setForm((prev) => ({ ...prev, [key]: e.target.value }));
  };

  const isDirty = JSON.stringify(form) !== JSON.stringify(initialForm);

  const handleReset = () => {
    setForm(initialForm);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.schoolName.trim()) {
      toast.error("School name is required");
      return;
    }

    setSaving(true);
    try {
      const mobileMoneyOperators = form.mobileMoneyOperatorsText
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);

      const payload = {
        schoolName: form.schoolName.trim(),
        tagline: form.tagline.trim(),
        about: form.about.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        address: form.address.trim(),
        logo: form.logo.trim(),
        currency: form.currency.trim() || "USD",
        mobileMoneyOperators,
        socials: {
          facebook: form.facebook.trim(),
          instagram: form.instagram.trim(),
          whatsapp: form.whatsapp.trim(),
        },
      };

      const { data } = await api.put("/settings", payload);
      const mapped = mapSettingsToForm(data.settings);
      setForm(mapped);
      setInitialForm(mapped);
      dispatch(fetchPublicSettings());
      toast.success("School settings updated");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to save settings");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[320px] items-center justify-center">
        <Spinner size="lg" label="Loading school settings" />
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="School Settings"
        description="Manage school identity, contact details, payment options, and social links shown across the website and portals."
        action={
          <div className="flex items-center gap-2">
            {isDirty ? (
              <Button type="button" variant="outline" onClick={handleReset} disabled={saving}>
                <RotateCcw className="h-4 w-4" />
                Reset
              </Button>
            ) : null}
            <Button type="submit" form="admin-settings-form" disabled={saving || !isDirty}>
              <Save className="h-4 w-4" />
              {saving ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        }
      />

      <form id="admin-settings-form" onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardHeader
            title="School Identity"
            description="Appears in the navigation bar, hero section, footer, and page metadata."
            action={<Building2 className="h-5 w-5 text-primary" />}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="School Name"
              placeholder="e.g. Al Hikma Academy"
              value={form.schoolName}
              onChange={updateField("schoolName")}
              required
            />
            <Input
              label="Tagline"
              placeholder="e.g. Excellence in Knowledge & Character"
              value={form.tagline}
              onChange={updateField("tagline")}
            />
            <div className="sm:col-span-2">
              <Field
                label="About the School"
                hint="Shown in the public About section and footer summary."
                htmlFor="settings-about"
              >
                <textarea
                  id="settings-about"
                  rows={4}
                  className={fieldBase}
                  placeholder="Write a brief overview of the school mission, programs, and values..."
                  value={form.about}
                  onChange={updateField("about")}
                />
              </Field>
            </div>
            <div className="sm:col-span-2">
              <Input
                label="Logo URL"
                placeholder="https://example.com/logo.png"
                hint="Optional direct image URL for the school crest or logo."
                value={form.logo}
                onChange={updateField("logo")}
              />
            </div>
          </div>
        </Card>

        <Card>
          <CardHeader
            title="Contact & Location"
            description="Displayed on the Contact page, admissions info, and website footer."
            action={<Mail className="h-5 w-5 text-primary" />}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Official Email"
              type="email"
              placeholder="admissions@school.edu"
              value={form.email}
              onChange={updateField("email")}
            />
            <Input
              label="Phone Number"
              placeholder="+252 61 000 0000"
              value={form.phone}
              onChange={updateField("phone")}
            />
            <div className="sm:col-span-2">
              <Input
                label="Campus Address"
                placeholder="KM4, Hodan District, Mogadishu"
                value={form.address}
                onChange={updateField("address")}
              />
            </div>
          </div>
        </Card>

        <Card>
          <CardHeader
            title="Finance & Payments"
            description="Controls fee display currency and accepted mobile money operators."
            action={<Wallet className="h-5 w-5 text-primary" />}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Currency Code"
              placeholder="USD"
              hint="3-letter currency code such as USD, SOS, or EUR."
              value={form.currency}
              onChange={updateField("currency")}
            />
            <Input
              label="Mobile Money Operators"
              placeholder="EVC Plus, Zaad, Sahal"
              hint="Separate multiple operators with commas."
              value={form.mobileMoneyOperatorsText}
              onChange={updateField("mobileMoneyOperatorsText")}
            />
          </div>
        </Card>

        <Card>
          <CardHeader
            title="Social Links"
            description="Links shown in the public footer and contact channels."
            action={<Globe className="h-5 w-5 text-primary" />}
          />
          <div className="grid gap-4 sm:grid-cols-3">
            <Input
              label="Facebook URL"
              placeholder="https://facebook.com/..."
              value={form.facebook}
              onChange={updateField("facebook")}
            />
            <Input
              label="Instagram URL"
              placeholder="https://instagram.com/..."
              value={form.instagram}
              onChange={updateField("instagram")}
            />
            <Input
              label="WhatsApp Number or Link"
              placeholder="https://wa.me/25261..."
              value={form.whatsapp}
              onChange={updateField("whatsapp")}
            />
          </div>
        </Card>

        <div className="flex items-center justify-end gap-3 pt-2">
          {isDirty ? (
            <Button type="button" variant="outline" onClick={handleReset} disabled={saving}>
              <RotateCcw className="h-4 w-4" />
              Discard Changes
            </Button>
          ) : null}
          <Button type="submit" disabled={saving || !isDirty}>
            <Save className="h-4 w-4" />
            {saving ? "Saving..." : "Save Settings"}
          </Button>
        </div>
      </form>
    </div>
  );
}
