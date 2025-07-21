import { useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

interface CustomCode {
  id?: number;
  name?: string;
  code: string;
  location: "head" | "body" | "footer";
}

/**
 * CustomCodeInjector
 *
 * This component loads the custom tracking/marketing codes configured in the
 * admin settings (stored under the `custom_codes` key in the `app_settings`
 * table) and injects them into the DOM.
 *
 * • head   → document.head.appendChild()
 * • body   → document.body.prepend()
 * • footer → document.body.appendChild()
 *
 * The component renders nothing visually. It simply performs the injection on
 * mount. Errors are logged to the console to avoid breaking the UI.
 */
const CustomCodeInjector = () => {
  useEffect(() => {
    const loadAndInjectCodes = async () => {
      try {
        const { data, error } = await supabase
          .from("app_settings")
          .select("value")
          .eq("key", "custom_codes")
          .single();

        if (error) {
          console.error("CustomCodeInjector – Supabase error:", error);
          return;
        }

        if (!data?.value) return;

        let codes: CustomCode[] = [];
        try {
          codes = JSON.parse(data.value);
        } catch (e) {
          console.error("CustomCodeInjector – JSON parse error:", e);
          return;
        }

        if (!Array.isArray(codes)) return;

        codes.forEach(({ id, code, location }) => {
          if (!code) return;

          const container = document.createElement("div");
          if (id) container.setAttribute("data-custom-code-id", id.toString());
          container.innerHTML = code;

          switch (location) {
            case "head":
              document.head.appendChild(container);
              break;
            case "body":
              document.body.prepend(container);
              break;
            case "footer":
            default:
              document.body.appendChild(container);
          }
        });
      } catch (err) {
        console.error("CustomCodeInjector – Unexpected error:", err);
      }
    };

    loadAndInjectCodes();
  }, []);

  return null;
};

export default CustomCodeInjector;
