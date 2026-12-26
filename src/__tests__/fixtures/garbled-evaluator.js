// A worker that answers the conduit with something that is not a conductor message, and stays alive.
postMessage('not a conductor message')
setInterval(() => {}, 1000)
