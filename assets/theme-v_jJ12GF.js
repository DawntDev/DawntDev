var e=`color-theme`,t=`motion`,n=`(() => {
    const root = document.documentElement;
    try {
        const saved = localStorage.getItem("${e}");
        const dark = saved ? saved === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
        root.classList.toggle("dark", dark);
        if (localStorage.getItem("${t}") === "paused") root.dataset.motion = "paused";
        if (sessionStorage.getItem("intro-seen")) root.dataset.intro = "seen";
    } catch {}
})();`;function r(){try{let t=localStorage.getItem(e);return t===`light`||t===`dark`?t:null}catch{return null}}function i(t,{persist:n=!0}={}){n&&c(e,t);let r=()=>document.documentElement.classList.toggle(`dark`,t===`dark`),i=window.matchMedia(`(prefers-reduced-motion: reduce)`).matches;document.startViewTransition&&!i?document.startViewTransition(r):r()}function a(){return document.documentElement.dataset.motion===`paused`}function o(e){let t=new MutationObserver(e);return t.observe(document.documentElement,{attributeFilter:[`data-motion`]}),()=>t.disconnect()}function s(e){c(t,e?`paused`:`running`),e?document.documentElement.dataset.motion=`paused`:delete document.documentElement.dataset.motion}function c(e,t){try{localStorage.setItem(e,t)}catch{}}export{s as a,r as i,n,o,a as r,i as t};