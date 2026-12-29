import { useState } from "react";
import { Link } from "react-router-dom";
import { chapters, closing, crystalsQuest, missionCount } from "@/game/story/chapters";
import { finale } from "@/game/story/finale";
import { restoreNexusStage } from "@/services/nexusStory";
import type { PlayerProgress } from "@/game/quests/types";
import "./nexus.css";

import type { useNexusStory } from "@/game/story/useNexusStory";

type Story = ReturnType<typeof useNexusStory>;
export function NexusStory({
  uid,
  progress,
  story,
}: {
  uid?: string;
  progress: PlayerProgress;
  story: Story;
}) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [sound, setSound] = useState(false);
  const unlocked = !!progress.completed[crystalsQuest] && story.cores.every(Boolean);
  const trial = finale[story.stage];
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!uid || !trial || busy) return;
    const values = [
      ...trial.labels.map((title) => Number(answers[title])),
      ...(story.stage === 2 ? [Number(answers.alasan)] : []),
    ];
    setBusy(true);
    try {
      const correct = await restoreNexusStage(uid, story.stage, values);
      setMessage(correct ? "" : trial.hint);
      if (correct) {
        setAnswers({});
        if (sound) chime(story.stage);
      }
    } catch {
      setMessage("Pemulihan belum tersimpan. Periksa koneksi dan coba lagi.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="nexus-story" aria-label="Jurnal cerita">
      <h2>The Lost Nexus</h2>
      <p>Sang Penjaga Tiga Kerajaan</p>
      <details open={!progress.completed[crystalsQuest]}>
        <summary>Prolog · Panggilan dari Central Hub</summary>
        <p>
          Pak Yusril meminta bantuanmu. Produksi, jalur antarkerajaan, dan catatan distribusi
          terganggu sejak Nexus padam.
        </p>
        <p>
          Gunakan WASD atau joystick. Temui Pak Yusril dan Math Guardian, buka Jurnal Misi, lalu
          kumpulkan Kristal Angka. Di mode 2D, pilih tempat dan kristal melalui peta Hub.
        </p>
      </details>
      <div className="nexus-cores">
        {chapters.map((chapter, i) => (
          <article
            key={chapter.core}
            className={story.cores[i] ? "lit" : ""}
            style={{ borderColor: chapter.color }}
          >
            <strong>Core of {chapter.core}</strong>
            <span>{story.cores[i] ? "Pulih" : "Padam"}</span>
          </article>
        ))}
      </div>
      {chapters.map((chapter, index) => (
        <details key={chapter.core}>
          <summary>
            {["Bab I", "Bab II", "Bab III"][index]} · {chapter.title} ·{" "}
            {
              chapter.missions.filter((m) => missionCount(story.ids, m) === m.questions.length)
                .length
            }
            /{chapter.missions.length}
          </summary>
          <ul>
            {chapter.missions.map((m) => (
              <li key={m.topic}>
                {m.episode[0]} · {m.npc} · {missionCount(story.ids, m)}/{m.questions.length}
              </li>
            ))}
          </ul>
          <Link className="btn alt slim" to={chapter.route}>
            Kunjungi {chapter.core}
          </Link>
        </details>
      ))}
      <h3>Bab Final · The Great Restoration</h3>
      {story.error && <p role="status">Progres Nexus belum dapat dibaca.</p>}
      {story.stage === 3 ? (
        <div className="nexus-epilogue">
          <h3>Guardian of MATHVERSE</h3>
          <p>Pak Yusril · “{closing}”</p>
          <p>Medali dan pin Penjaga Nexus diperoleh. Ketiga kerajaan tetap terbuka.</p>
          <strong>MATHVERSE VII — EXPLORE. SOLVE. BUILD.</strong>
          <p>The Nexus is restored. Your adventure continues.</p>
        </div>
      ) : unlocked && trial ? (
        <form onSubmit={submit} key={story.stage}>
          <progress max={3} value={story.stage} aria-label="Pemulihan monumen" />
          <h4>
            {story.stage + 1}. {trial.title}
          </h4>
          <p>{trial.prompt}</p>
          {story.stage === 2 && (
            <div aria-label="Diagram titik jaringan">
              {[
                ["Perairan", 10],
                ["Permukiman", 6],
                ["Taman", 4],
              ].map(([name, count]) => (
                <div key={name}>
                  {name} <meter min={0} max={10} value={Number(count)} /> {count}
                </div>
              ))}
            </div>
          )}
          {trial.labels.map((title) => (
            <label key={title}>
              {title}
              <input
                required
                type="number"
                min="0"
                inputMode="numeric"
                value={answers[title] ?? ""}
                onChange={(event) => setAnswers({ ...answers, [title]: event.target.value })}
              />
            </label>
          ))}
          {story.stage === 2 && (
            <label>
              Alasan
              <select
                aria-label="Alasan"
                required
                value={answers.alasan ?? ""}
                onChange={(e) => setAnswers({ ...answers, alasan: e.target.value })}
              >
                <option value="">Pilih alasan</option>
                <option value="0">Semua kawasan harus menerima jumlah yang sama.</option>
                <option value="1">Setiap titik membutuhkan satu komponen.</option>
                <option value="2">Kawasan terkecil harus menerima paling banyak.</option>
              </select>
            </label>
          )}
          <label>
            <input
              type="checkbox"
              checked={sound}
              onChange={(event) => setSound(event.target.checked)}
            />{" "}
            Bunyi saat inti menyala
          </label>
          <button className="btn" disabled={busy || !uid}>
            Pulihkan Nexus
          </button>
          <p role="status">{message}</p>
        </form>
      ) : (
        <p>Selesaikan Kristal Angka dan pulihkan tiga Core untuk membuka panel monumen.</p>
      )}
    </section>
  );
}

function chime(stage: number) {
  try {
    const audio = new AudioContext();
    const voice = audio.createOscillator();
    const volume = audio.createGain();
    voice.frequency.value = [392, 494, 587][stage] ?? 392;
    volume.gain.setValueAtTime(0.06, audio.currentTime);
    volume.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.24);
    voice.connect(volume).connect(audio.destination);
    voice.start();
    voice.stop(audio.currentTime + 0.25);
    voice.onended = () => {
      void audio.close();
    };
    void audio.resume();
  } catch {
    /* Peramban dapat menolak audio. */
  }
}
