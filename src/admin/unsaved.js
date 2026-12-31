import { useEffect } from "react";

let unsaved = false;
const ask = () => !unsaved || window.confirm("Your changes are not saved. Leave without saving?");
const stop = e => { if (unsaved) e.preventDefault(); };

// Pass true while a form has changes. ask() checks before moving to another screen.
export function useUnsaved(changed) {
  useEffect(() => {
    if (changed === undefined) return;
    unsaved = changed;
    window.addEventListener("beforeunload", stop);
    return () => { unsaved = false; window.removeEventListener("beforeunload", stop); };
  }, [changed]);
  return { ask };
}
