/* Optional KakaoTalk sharing. Default recipient picker supports multiple targets
 * in supported KakaoTalk app versions. The user selects recipients and sends.
 * The official JavaScript platform key is a public client identifier, not a secret.
 * See https://developers.kakao.com/docs/ko/kakaotalk-share/js-link
 */
(function () {
  "use strict";
  const button = document.getElementById("kakao-share-btn");
  const config = document.querySelector('meta[name="kakao-javascript-key"]');
  const shareMeta = document.querySelector('meta[property="og:url"]');
  const status = document.getElementById("share-status");
  const key = (config && config.content || "").trim();
  const requestUrl = shareMeta && shareMeta.content;
  if (!button || !key || !requestUrl) return;

  function reportFailure() {
    if (status) status.textContent = "카카오톡 공유를 열지 못했습니다. 청첩장 공유하기 또는 링크 복사하기를 이용해 주세요.";
  }

  function enableShare() {
    try {
      const sdk = window.Kakao;
      if (!sdk || !sdk.Share || typeof sdk.Share.sendScrap !== "function") return;
      if (!sdk.isInitialized()) sdk.init(key);
      if (!sdk.isInitialized()) return;
      button.addEventListener("click", function () {
        if (status) status.textContent = "";
        try {
          // Reuse the invitation's existing Open Graph title, date, and image.
          // Default picker, no customization permission or friend-list access.
          const result = sdk.Share.sendScrap({ requestUrl: requestUrl });
          if (result && typeof result.catch === "function") result.catch(reportFailure);
        } catch (_) {
          reportFailure();
        }
      });
      button.hidden = false;
    } catch (_) {
      // Do not affect existing Web Share and copy-link controls.
      button.hidden = true;
    }
  }

  if (window.Kakao) {
    enableShare();
    return;
  }
  const script = document.createElement("script");
  script.src = "https://t1.kakaocdn.net/kakao_js_sdk/2.8.5/kakao.min.js";
  script.integrity = "sha384-v6JKY3z4FUkWq21oZDHZe74YvuPk/WUrVLrDHTBojHXClOSa3iXy7sCXPY1jkFbj";
  script.crossOrigin = "anonymous";
  script.async = true;
  script.addEventListener("load", enableShare, { once: true });
  document.head.appendChild(script);
})();
