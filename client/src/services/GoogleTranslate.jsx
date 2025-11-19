import { useEffect } from "react";

export default function GoogleTranslate() {
  useEffect(() => {
    // Prevent loading the script twice
    if (!window.googleTranslateScriptLoaded) {
      const script = document.createElement("script");
      script.src = "//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
      script.async = true;
      document.body.appendChild(script);
      window.googleTranslateScriptLoaded = true;
    }

    // Define Google init function ONCE
    if (!window.googleTranslateElementInit) {
      window.googleTranslateElementInit = () => {
        if (!window.googleTranslateWidgetInit) {
          new window.google.translate.TranslateElement(
            {
              pageLanguage: "en",
              autoDisplay: false,
            },
            "google_translate_element"
          );
          window.googleTranslateWidgetInit = true;
        }
      };
    }
  }, []);

  return (
    <div id="google_translate_element"></div>
  );
}
