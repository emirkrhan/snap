import { invoke } from "@tauri-apps/api/core";

export function onDragStart(e: React.MouseEvent) {
  if (e.button !== 0) return;
  const target = e.target as HTMLElement;
  if (target.closest("input, textarea, button, a, select")) return;
  invoke("start_drag");
}

// Collapsed widget için sadece dikey sürükleme
export function onVerticalDragStart(e: React.MouseEvent, windowWidth: number): Promise<boolean> {
  return new Promise((resolve) => {
    if (e.button !== 0) { resolve(false); return; }
    e.preventDefault();
    e.stopPropagation();

    const startScreenY = e.screenY;
    let dragged = false;
    let winY: number | null = null;

    invoke<number>("get_y_position").then((y) => { winY = y; });

    const onMove = (me: MouseEvent) => {
      if (Math.abs(me.screenY - startScreenY) > 3) dragged = true;
      if (winY === null) return;
      const deltaY = me.screenY - startScreenY;
      invoke("set_y_position", { y: winY + deltaY, windowWidth });
    };

    const onUp = (me: MouseEvent) => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
      if (dragged && winY !== null) {
        const finalY = winY + (me.screenY - startScreenY);
        localStorage.setItem("snap_widget_y", String(finalY));
      }
      resolve(dragged);
    };

    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
  });
}
