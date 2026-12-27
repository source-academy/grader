// An evaluator built with Conductor 0.8.3 (protocol 0): a host on protocol 1 must refuse it. Bundled from a
// BasicEvaluator subclass with `esbuild --bundle --format=esm --platform=node --minify`.
var c
;(function (e) {
  ;((e[(e.CALL = 0)] = 'CALL'),
    (e[(e.RETURN = 1)] = 'RETURN'),
    (e[(e.RETURN_ERR = 2)] = 'RETURN_ERR'))
})(c || (c = {}))
var a
;(function (e) {
  ;((e[(e.PROTOCOL_VERSION = 0)] = 'PROTOCOL_VERSION'),
    (e[(e.PROTOCOL_MIN_VERSION = 0)] = 'PROTOCOL_MIN_VERSION'),
    (e[(e.SETUP_MESSAGES_BUFFER_SIZE = 10)] = 'SETUP_MESSAGES_BUFFER_SIZE'))
})(a || (a = {}))
var g
;(function (e) {
  ;((e.UNKNOWN = '__unknown'),
    (e.INTERNAL = '__internal'),
    (e.EVALUATOR = '__evaluator'),
    (e.EVALUATOR_SYNTAX = '__evaluator_syntax'),
    (e.EVALUATOR_TYPE = '__evaluator_type'),
    (e.EVALUATOR_RUNTIME = '__evaluator_runtime'))
})(g || (g = {}))
var _ = class e {
    t = []
    i = []
    push(t) {
      this.i.push(t)
    }
    pop() {
      if (this.t.length === 0) {
        if (this.i.length === 0) throw new Error('queue is empty')
        let t = this.t
        ;((this.t = this.i.reverse()), (this.i = t))
      }
      return this.t.pop()
    }
    get length() {
      return this.t.length + this.i.length
    }
    clone() {
      let t = new e()
      return ((t.t = [...this.t]), (t.i = [...this.i]), t)
    }
  },
  T = class {
    h = new _()
    u = new _()
    push(t) {
      this.u.length !== 0 ? this.u.pop()(t) : this.h.push(t)
    }
    async pop() {
      return this.h.length !== 0
        ? this.h.pop()
        : new Promise((t, s) => {
            this.u.push(t)
          })
    }
    tryPop() {
      if (this.h.length !== 0) return this.h.pop()
    }
    constructor() {
      this.push = this.push.bind(this)
    }
  }
var I = class extends Error {
  name = 'ConductorError'
  errorType = g.UNKNOWN
  constructor(t) {
    super(t)
  }
}
var o = class extends I {
  name = 'ConductorInternalError'
  errorType = g.INTERNAL
  constructor(t) {
    super(t)
  }
}
var N = class {
    name
    t
    i = new Set()
    h = !0
    o = []
    send(t, s) {
      ;(this.l(), this.t.postMessage(t, s ?? []))
    }
    subscribe(t) {
      if ((this.l(), this.i.add(t), this.o)) {
        for (let s of this.o) t(s)
        delete this.o
      }
    }
    unsubscribe(t) {
      ;(this.l(), this.i.delete(t))
    }
    close() {
      ;(this.l(), (this.h = !1), this.t?.close())
    }
    l() {
      if (!this.h) throw new o(`Channel ${this.name} has been closed`)
    }
    _(t) {
      if ((this.l(), this.o)) {
        if (this.o.length >= a.SETUP_MESSAGES_BUFFER_SIZE)
          return console.warn('Channel buffer full; message dropped (no subscribers on channel)', t)
        this.o.push(t)
      } else for (let s of this.i) s(t)
    }
    listenToPort(t) {
      ;(t.addEventListener('message', s => this._(s.data)), t.start())
    }
    replacePort(t) {
      ;(this.l(), this.t?.close(), (this.t = t), this.listenToPort(t))
    }
    constructor(t, s) {
      ;((this.name = t), this.replacePort(s))
    }
  },
  E = class {
    name
    u
    p = new T()
    async receive() {
      return this.p.pop()
    }
    tryReceive() {
      return this.p.tryPop()
    }
    send(t, s) {
      this.u.send(t, s)
    }
    close() {
      this.u.unsubscribe(this.p.push)
    }
    constructor(t) {
      ;((this.name = t.name), (this.u = t), this.u.subscribe(this.p.push))
    }
  },
  w = class {
    m = !0
    C
    v
    P = new Map()
    M = new Map()
    j = []
    A(t) {
      let { port1: s, port2: r } = new MessageChannel(),
        i = new N(t, s)
      ;(this.C.postMessage([t, r], [r]), this.P.set(t, i))
    }
    l() {
      if (!this.m) throw new o('Conduit already terminated')
    }
    registerPlugin(t, ...s) {
      this.l()
      let r = []
      for (let n of t.channelAttach) (this.P.has(n) || this.A(n), r.push(this.P.get(n)))
      let i = new t(this, r, ...s)
      if (i.id !== void 0) {
        if (this.M.has(i.id)) throw new o(`Plugin ${i.id} already registered`)
        this.M.set(i.id, i)
      }
      return (this.j.push(i), i)
    }
    unregisterPlugin(t) {
      this.l()
      let s = 0
      for (let r = 0; r < this.j.length; ++r) (this.j[s] === t && ++s, (this.j[r] = this.j[r + s]))
      for (let r = this.j.length - 1, i = this.j.length - s; r >= i; --r) delete this.j[r]
      ;(t.id && this.M.delete(t.id), t.destroy?.())
    }
    lookupPlugin(t) {
      if ((this.l(), !this.M.has(t))) throw new o(`Plugin ${t} not registered`)
      return this.M.get(t)
    }
    terminate() {
      this.l()
      for (let t of this.j) t.destroy?.()
      ;(this.C.terminate?.(), (this.m = !1))
    }
    $(t) {
      let [s, r] = t
      if (this.P.has(s)) {
        let i = this.P.get(s)
        this.v ? i.listenToPort(r) : i.replacePort(r)
      } else {
        let i = new N(s, r)
        this.P.set(s, i)
      }
    }
    constructor(t, s = !1) {
      ;((this.C = t), t.addEventListener('message', r => this.$(r.data)), (this.v = s))
    }
  }
async function S(e) {
  return (await import(e)).plugin
}
async function W(e) {
  return await S(e)
}
var f = class {
    type = c.CALL
    data
    constructor(t, s, r) {
      this.data = { fn: t, args: s, invokeId: r }
    }
  },
  A = class {
    type = c.RETURN_ERR
    data
    constructor(t, s) {
      this.data = { invokeId: t, err: s }
    }
  },
  C = class {
    type = c.RETURN
    data
    constructor(t, s) {
      this.data = { invokeId: t, res: s }
    }
  }
function U(e, t) {
  let s = [],
    r = 0
  return (
    e.subscribe(async i => {
      switch (i.type) {
        case c.CALL: {
          let { fn: n, args: u, invokeId: l } = i.data
          try {
            let d = await t[n](...u)
            l > 0 && e.send(new C(l, d))
          } catch (d) {
            l > 0 && e.send(new A(l, d))
          }
          break
        }
        case c.RETURN: {
          let { invokeId: n, res: u } = i.data
          ;(s[n]?.[0]?.(u), delete s[n])
          break
        }
        case c.RETURN_ERR: {
          let { invokeId: n, err: u } = i.data
          ;(s[n]?.[1]?.(u), delete s[n])
          break
        }
      }
    }),
    new Proxy(
      {},
      {
        get(i, n, u) {
          let l = Reflect.get(i, n, u)
          if (l) return l
          let d =
            typeof n == 'string' && n.charAt(0) === '$'
              ? (...m) => {
                  e.send(new f(n, m, 0))
                }
              : (...m) => {
                  let P = ++r
                  return (
                    e.send(new f(n, m, P)),
                    new Promise((O, B) => {
                      s[P] = [O, B]
                    })
                  )
                }
          return (Reflect.set(i, n, d, u), d)
        },
      },
    )
  )
}
var h, v
;((function (e) {
  ;((e.CHUNK = '__chunk'),
    (e.FILE = '__file_rpc'),
    (e.SERVICE = '__service'),
    (e.STANDARD_IO = '__stdio'),
    (e.RESULT = '__result'),
    (e.ERROR = '__error'),
    (e.STATUS = '__status'),
    (e.PLUGIN = '__plugin'))
})(h || (h = {})),
  (function (e) {
    ;((e.HOST_MAIN = '__host_main'), (e.RUNNER_MAIN = '__runner_main'))
  })(v || (v = {})))
var V
;(function (e) {
  ;((e[(e.VOID = 0)] = 'VOID'),
    (e[(e.BOOLEAN = 1)] = 'BOOLEAN'),
    (e[(e.NUMBER = 2)] = 'NUMBER'),
    (e[(e.CONST_STRING = 3)] = 'CONST_STRING'),
    (e[(e.EMPTY_LIST = 4)] = 'EMPTY_LIST'),
    (e[(e.PAIR = 5)] = 'PAIR'),
    (e[(e.ARRAY = 6)] = 'ARRAY'),
    (e[(e.CLOSURE = 7)] = 'CLOSURE'),
    (e[(e.OPAQUE = 8)] = 'OPAQUE'),
    (e[(e.LIST = 9)] = 'LIST'),
    (e[(e.ANY = 10)] = 'ANY'),
    (e[(e.INTEGER = 11)] = 'INTEGER'))
})(V || (V = {}))
var p
;(function (e) {
  ;((e[(e.HELLO = 0)] = 'HELLO'), (e[(e.ABORT = 1)] = 'ABORT'), (e[(e.ENTRY = 2)] = 'ENTRY'))
})(p || (p = {}))
var L = class {
    type = p.ABORT
    data
    constructor(t) {
      this.data = { minVersion: t }
    }
  },
  y = class {
    type = p.HELLO
    data = { version: a.PROTOCOL_VERSION }
  }
var R
;(function (e) {
  ;((e[(e.ONLINE = 0)] = 'ONLINE'),
    (e[(e.EVAL_READY = 1)] = 'EVAL_READY'),
    (e[(e.RUNNING = 2)] = 'RUNNING'),
    (e[(e.WAITING = 3)] = 'WAITING'),
    (e[(e.BREAKPOINT = 4)] = 'BREAKPOINT'),
    (e[(e.STOPPED = 5)] = 'STOPPED'),
    (e[(e.ERROR = 6)] = 'ERROR'))
})(R || (R = {}))
var M = class {
  id = v.RUNNER_MAIN
  t
  i
  o
  u
  h
  l
  p
  m
  _
  j
  C
  v = new Map([
    [
      p.HELLO,
      function (t) {
        t.data.version < a.PROTOCOL_MIN_VERSION
          ? (this.l.send(new L(a.PROTOCOL_MIN_VERSION)),
            console.error(
              `Host's protocol version (${t.data.version}) must be at least ${a.PROTOCOL_MIN_VERSION}`,
            ))
          : console.log(`Host is using protocol version ${t.data.version}`)
      },
    ],
    [
      p.ABORT,
      function (t) {
        ;(console.error(
          `Host expects at least protocol version ${t.data.minVersion}, but we are on version ${a.PROTOCOL_VERSION}`,
        ),
          this.o.terminate())
      },
    ],
    [
      p.ENTRY,
      async function (t) {
        try {
          await this.t.startEvaluator(t.data)
        } catch (s) {
          ;(console.error('Evaluator error:', s), this.updateStatus(R.ERROR, !0))
        }
      },
    ],
  ])
  requestFile(t) {
    return this.u.requestFile(t)
  }
  async requestChunk() {
    return (await this.h.receive()).chunk
  }
  async requestInput(t) {
    this.p.send({ message: t ?? '', kind: 'inputRequest' })
    let { message: s } = await this.p.receive()
    return s
  }
  tryRequestInput() {
    return this.p.tryReceive()?.message
  }
  R = 0
  sendOutput(t) {
    ;(this.R++, this.p.send({ message: t }))
  }
  sendResult(t) {
    ;(this.R++, this.m.send({ result: t }))
  }
  sendError(t) {
    ;(this.R++, this._.send({ error: t }))
  }
  updateStatus(t, s) {
    this.j.send({ status: t, isActive: s, sentCount: this.R })
  }
  async hostLoadPlugin(t) {
    await this.C.requestLoadPlugin(t)
  }
  async hostQueryPluginResolutions(t) {
    return this.C.queryPluginResolutions(t)
  }
  registerPlugin(t, ...s) {
    return this.o.registerPlugin(t, ...s)
  }
  unregisterPlugin(t) {
    this.o.unregisterPlugin(t)
  }
  registerModule(t) {
    if (!this.i) throw new o('Evaluator has no data interface')
    return this.registerPlugin(t, this.t)
  }
  unregisterModule(t) {
    this.unregisterPlugin(t)
  }
  async importAndRegisterExternalPlugin(t, ...s) {
    let r = await S(t)
    return this.registerPlugin(r, ...s)
  }
  async importAndRegisterExternalModule(t) {
    let s = await W(t)
    return this.registerModule(s)
  }
  static channelAttach = [
    h.FILE,
    h.CHUNK,
    h.SERVICE,
    h.STANDARD_IO,
    h.RESULT,
    h.ERROR,
    h.STATUS,
    h.PLUGIN,
  ]
  constructor(t, [s, r, i, n, u, l, d, m], P) {
    ;((this.o = t),
      (this.u = U(s, {})),
      (this.h = new E(r)),
      (this.l = i),
      (this.p = new E(n)),
      (this.m = u),
      (this._ = l),
      (this.j = d),
      (this.C = U(m, {})),
      this.l.send(new y()),
      this.l.subscribe(O => {
        this.v.get(O.type)?.call(this, O)
      }),
      (this.t = new P(this)),
      (this.i = this.t.hasDataInterface ?? !1))
  }
}
function x(e, t = self) {
  let s = new w(t, !1)
  return { runnerPlugin: s.registerPlugin(M, e), conduit: s }
}
var k = class {
  conductor
  pendingWork = 0
  onPendingWorkSettled = null
  beginPendingWork() {
    this.pendingWork++
  }
  endPendingWork() {
    if (this.pendingWork === 0)
      throw new o('endPendingWork() called without a matching beginPendingWork()')
    ;(this.pendingWork--,
      this.pendingWork === 0 && (this.onPendingWorkSettled?.(), (this.onPendingWorkSettled = null)))
  }
  nextPendingWorkSettled() {
    return this.pendingWork === 0
      ? Promise.resolve()
      : new Promise(t => {
          this.onPendingWorkSettled = t
        })
  }
  async startEvaluator(t) {
    try {
      let s = await this.conductor.requestFile(t)
      if (!s) throw new o('Cannot load entrypoint file')
      this.conductor.sendResult(await this.evaluateFile(t, s))
    } catch (s) {
      throw (this.conductor.updateStatus(R.ERROR, !0), s)
    }
    for (await this.awaitPendingWorkSettled(); ;) {
      this.conductor.updateStatus(R.EVAL_READY, !0)
      let s = await this.conductor.requestChunk()
      this.conductor.updateStatus(R.RUNNING, !0)
      try {
        this.conductor.sendResult(await this.evaluateChunk(s))
      } catch (r) {
        ;(console.error('Evaluator error:', r), this.conductor.updateStatus(R.ERROR, !0))
      }
      await this.awaitPendingWorkSettled()
    }
  }
  async awaitPendingWorkSettled() {
    for (; this.pendingWork > 0;) await this.nextPendingWorkSettled()
  }
  async evaluateFile(t, s) {
    return this.evaluateChunk(s)
  }
  constructor(t) {
    this.conductor = t
  }
}
var b = class extends k {
  async evaluateChunk() {
    this.conductor.sendOutput('never delivered')
  }
}
x(b)
