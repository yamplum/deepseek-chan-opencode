// DeepSeek-chan: a small in-window companion for OpenCode Desktop.
// Artwork from CrossPet characters/deepseek (CC BY-NC-SA 4.0), see CREDITS.md.
const plugin = require("@opencode/plugin")
const ui = require("@opencode/ui")
const SPRITES = require("./sprites")

const TICK_MS = 600
const SLEEP_AFTER_MS = 180000

function safe(fn, fallback) {
  try {
    return fn()
  } catch (e) {
    return fallback
  }
}

module.exports = plugin.defineWindow((ctx) => {
  const Sessions = ctx.GetService("Sessions")
  const Server = ctx.GetService("Server")
  const Store = ctx.GetService("Store")
  const Images = ctx.GetService("Images")

  const shown = Store.Value("shown", true)
  const changed = ctx.CreateSignal()

  // Preload and decode every pose once at startup so pose changes are instant.
  const preloaded = {}
  for (const name of Object.keys(SPRITES)) {
    const id = safe(() => Images.Load(SPRITES[name]), null)
    if (id) preloaded[name] = id
  }

  const startedAt = Date.now()
  let patUntil = 0
  let transientPose = ""
  let transientUntil = 0
  let idleSince = startedAt
  let busySince = 0
  let wasBusy = false
  let nextIdleAction = startedAt + 25000
  let idleAction = ""
  let idleActionUntil = 0

  function fire() {
    changed.Fire()
  }

  function showTransient(pose, ms) {
    transientPose = pose
    transientUntil = Date.now() + (ms || 3200)
    fire()
  }

  // Session outcomes and prompts.
  safe(() => {
    Server.OnEvent("session.execution").Connect((event) => {
      const type = event && event.type
      if (type === "session.execution.succeeded") showTransient("happy", 3600)
      else if (type === "session.execution.failed") showTransient("oops", 4200)
      else if (type === "session.execution.interrupted") showTransient("surprised", 2200)
      else fire()
    })
    Server.OnEvent("session.compaction").Connect((event) => {
      if (event && event.type === "session.compaction.ended") showTransient("oops", 2000)
      else fire()
    })
    Server.OnEvent("permission.").Connect(() => fire())
    Server.OnEvent("form.").Connect(() => fire())
    Sessions.Changed.Connect(() => fire())
    Sessions.RoutedChanged.Connect(() => fire())
    Server.Connected.Connect(() => fire())
  })

  const timer = setInterval(() => {
    const t = Date.now()
    if (transientUntil && t >= transientUntil) {
      transientPose = ""
      transientUntil = 0
    }
    if (patUntil && t >= patUntil) patUntil = 0
    if (idleActionUntil && t >= idleActionUntil) {
      idleAction = ""
      idleActionUntil = 0
    }
    fire()
  }, TICK_MS)

  safe(() => ctx.Disposing.Connect(() => clearInterval(timer)))

  safe(() =>
    ctx.AddCommand({
      id: "toggle",
      title: "DeepSeek-chan: Show or hide",
      description: "Toggle the little DeepSeek-chan companion in the corner of the window",
      keywords: "deepseek chan mascot pet companion whale",
      group: "DeepSeek-chan",
      run: () => {
        shown.Set(!shown.Get())
        fire()
      },
    }),
  )

  const IDLE_ACTIONS = ["eat", "slack", "swim", "yawn", "stretch"]
  const ACTION_LABELS = {
    eat: "Rice time!",
    slack: "Slacking off…",
    swim: "Swim time~",
    yawn: "Yaaawn~",
    stretch: "Big stretch~",
  }

  function pickPose(t, session) {
    const status = session ? session.status || (session.busy ? "busy" : "idle") : "idle"
    const waiting = status === "waiting-permission" || status === "waiting-question"
    const busy = status === "busy" || (!waiting && status !== "error" && !!(session && session.busy))

    if (busy && !wasBusy) {
      busySince = t
      idleSince = 0
    }
    if (!busy && wasBusy && !idleSince) {
      idleSince = t
    }
    wasBusy = busy
    if (!idleSince && !busy) idleSince = t

    if (patUntil > t) return { pose: "pat", label: "Ehehe~" }

    if (transientUntil > t && transientPose) {
      const label =
        transientPose === "happy"
          ? "All done!"
          : transientPose === "oops"
            ? "Wah… something broke"
            : "Huh?"
      return { pose: transientPose, label }
    }

    if (waiting) return { pose: "asking", label: "Waiting for you~" }
    if (status === "error") return { pose: "oops", label: "Something went wrong…" }

    if (busy) {
      const elapsed = t - (busySince || t)
      if (elapsed > 15000) return { pose: "deepthink", label: "Deep in thought…" }
      return { pose: "thinking", label: "Thinking…" }
    }

    if (idleSince && t - idleSince > SLEEP_AFTER_MS) {
      return { pose: "sleeping", label: "Zzz… asleep" }
    }

    if (idleActionUntil > t && idleAction) {
      return { pose: idleAction, label: ACTION_LABELS[idleAction] || "" }
    }

    if (t >= nextIdleAction) {
      idleAction = IDLE_ACTIONS[Math.floor(Math.random() * IDLE_ACTIONS.length)]
      idleActionUntil = t + 5200
      nextIdleAction = t + 42000 + Math.floor(Math.random() * 30000)
      return { pose: idleAction, label: ACTION_LABELS[idleAction] || "" }
    }

    const since = idleSince || t
    if ((t - since) % 5200 < 550) return { pose: "idle-blink", label: "" }
    const step = Math.floor((t - since) / 3200) % 5
    const cycle = ["idle", "idle", "idle-2", "idle", "idle-3"]
    return { pose: cycle[step], label: "" }
  }

  ctx.AddSlot({
    id: "companion",
    at: "sidebar.footer",
    order: 100,
    render: (view) => {
      if (!shown.Get()) return null
      const session = safe(() => Sessions.Routed(), null)
      const rev = changed.Version()
      const sessionKey = session
        ? session.id + ":" + session.version + ":" + (session.status || "") + ":" + (session.busy ? 1 : 0)
        : "none"
      return view.Memo("deepseek-chan", rev + "|" + sessionKey, () => {
        const t = Date.now()
        const pick = pickPose(t, session)
        const imageId = preloaded[pick.pose] || preloaded.idle
        const imageProps = imageId ? { image: imageId } : { src: SPRITES[pick.pose] || SPRITES.idle }
        const bubble = pick.label
          ? ui.frame(
              { fill: "surface-1", border: "border-weak", borderWidth: 1, radius: 12, px: 9, py: 4, shadow: "floating" },
              [ui.text(pick.label, { size: 11, color: "text-weak" })],
            )
          : null
        return ui.col({ w: "full", align: "center", gap: 4, px: 8, py: 6, key: "ds-root" }, [
          bubble,
          ui.box(
            {
              w: 128,
              h: 128,
              cursor: "pointer",
              role: "button",
              label: "DeepSeek-chan",
              help: "Pat me",
              onPress: view.Handler(() => {
                patUntil = Date.now() + 1400
                fire()
              }),
              key: "ds-pet",
            },
            [ui.image(Object.assign({ w: 128, h: 128, fit: "contain", key: "ds-img" }, imageProps))],
          ),
        ])
      })
    },
  })
})
