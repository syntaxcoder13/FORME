import { scenes } from "@/lib/studio/studioConfig";

export function StudioProgress({ jump }: { jump: (index: number) => void }) {
  return (
    <nav className="studio-progress" aria-label="Studio scenes">
      {scenes.map((scene, i) =>
        <button key={scene.id} type="button" onClick={() => jump(i)} aria-label={scene.title}>
          <span />
        </button>)}
    </nav>
  );
}
