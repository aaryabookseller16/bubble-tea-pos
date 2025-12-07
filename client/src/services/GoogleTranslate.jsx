import { useEffect } from "react";
import "../styles/google-translate.css"; // make sure this file exists

export default function GoogleTranslate() {
  useEffect(() => {
    // Load the script only once
    if (!window.googleTranslateScriptLoaded) {
      const script = document.createElement("script");
      script.src =
        "//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
      script.async = true;
      document.body.appendChild(script);
      window.googleTranslateScriptLoaded = true;
    }

    // Init function only once
    if (!window.googleTranslateElementInit) {
      window.googleTranslateElementInit = () => {
        if (!window.googleTranslateWidgetInit && window.google?.translate) {
          new window.google.translate.TranslateElement(
            {
              pageLanguage: "en",
              autoDisplay: false,
              // Only show ~10 common languages
              includedLanguages:
                "en,es,fr,de,zh-CN,hi,ar,pt,ja,ru",
            },
            "google_translate_element"
          );
          window.googleTranslateWidgetInit = true;
        }
      };
    }
  }, []);

  return (
    <div className="gt-container">
      <label className="gt-label" htmlFor="google_translate_element">
        Select Language
      </label>
      <div id="google_translate_element" className="gt-widget" />
    </div>
  );
}