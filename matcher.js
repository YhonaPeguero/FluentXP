// Evalúa intenciones en respuestas cortas de la misión. No califica la gramática.
;(function (root) {
  'use strict'

  const objects = {
    logs: /\b(?:logs?|log files?|stack traces?|tracebacks?|screenshots?|error(?:s| messages?| codes?| details?)?|(?:technical|more|further|additional|some) (?:details|info|information|context)|details|steps to reproduce|reproduction steps)\b/,
    receipt: /\b(?:receipts?|proof of payment|payment proof|(?:order|payment|transaction|charge|transfer) (?:id|ref|reference|number|code|confirmation)|reference (?:number|code) (?:for|of) (?:the |your )?(?:payment|transaction))\b/,
    booking: /\b(?:(?:booking|reservation|confirmation) (?:ref|reference|number|id|code|confirmation)|(?:reference|code|number) (?:for|of|on) (?:the |your )?(?:booking|reservation)|pnr)\b/
  }
  const send = /^(?:send|share|show|forward|email|attach|provide|give|tell|upload|pass|post|paste|confirm|read me|let me (?:see|know|have)|pull up|walk me through)\b/
  const sendGerund = /\b(?:would|do) you mind (?:sending|sharing|showing|forwarding|attaching|providing|giving|uploading|confirming)\b/
  const ask = /\b(?:(?:can|could|may|might) (?:i|we) (?:please )?(?:have|get|see|check|take a look at|ask for)|do you have|have you got|is there|what(?:s| is| are| was)?$|^(?:what|whats) (?:is |are |was )?(?:the|your|their)|(?:i|we) (?:need|would like)(?! to (?:send|share|check|read|review))|(?:id|wed) like)\b/
  const technical = /^(?:(?:hey|sorry|please|so|ok|okay) )?(?:(?:(?:can|could|would) you (?:please )?tell me )?what (?:happened|went wrong|are you seeing|did you see|exactly happened)|when did (?:it|this|the issue) (?:start|happen)|how (?:do|can|could) (?:i|we) (?:reproduce|replicate)|(?:could|can|would) you (?:please )?(?:describe|explain) (?:the |this )?(?:problem|issue|bug|error)|(?:can|could) you (?:please )?tell me more)\b/

  function requests(line, goal) {
    if (goal === 'logs' && technical.test(line)) return !/\bwhat (?:exactly )?(?:happened|went wrong)\b/.test(line)
    const object = objects[goal].exec(line)
    if (!object) return false
    const prefix = line.slice(0, object.index).trim()
    if (/\b(?:delete|remove|ignore|forget|lose|hide|erase|cancel|destroy|discard)\b/.test(prefix)) return false
    if (ask.test(prefix) || sendGerund.test(prefix)) return true
    // Exige una petición real. «Can you check the logs?» delega la investigación.
    const imperative = prefix.replace(/^.*?\b(?:could|would|can|will) you /, '')
      .replace(/^(?:please|kindly|possibly) /, '')
    if (send.test(imperative) || /\b(?:please|kindly) (?:send|share|show|give|provide|forward|email)\b/.test(prefix)) return true
    return /^(?:please |please$)?(?:the|your|a|some|any)?$/.test(prefix) && /\bplease\b/.test(line)
  }

  const commitment = /\b(?:(?:i|we) (?:will|am going to|are going to|promise to|can)|let (?:me|us)|allow me to|our team will) (?:definitely |personally |just |also |now |quickly |help )?/
  const investigation = /^(?:investigate|debug|look into|dig into|look at|take a look|check(?: on| out)?|review|verify|examine|analy[sz]e|troubleshoot|inspect|double check|find out|figure out|see (?:why|what)|work on|trace|research)\b/
  const issue = /\b(?:it|this|that|what|why|how|issues?|problems?|payments?|charges?|transactions?|duplicates?|bugs?|errors?|logs?|details|incident|outage|case|cause|happened|system|report|server|failure|account|records?|billing|team|bank|order|receipt|bookings?|reservations?|rooms?|keys?|confirmation|booking email|your email|email delivery|request|situation|matter|status|card|app)\b/
  const response = /^(?:get back (?:to|with) you|come back to you|call back|be back with an update|get in touch|follow up|check back (?:in )?with you|report back|(?:call|email|message|contact|text|update|notify|inform) (?:you|her|him|them|mara|leo|alex|the team)|reply|respond|let you know|keep you (?:posted|updated|informed)|(?:send|give|provide|share|have|deliver|post|bring)(?: you)? (?:an? |the |another |my |your )?(?:status )?(?:update|answer|response|report)|be in touch|reach out to you)\b/
  const day = /\b(?:tomorrow|today|tonight|(?:this|next) (?:morning|afternoon|evening|week)|monday|tuesday|wednesday|thursday|friday|saturday|sunday|(?:by |before |at )?(?:noon|midnight|lunch|lunchtime|eod|cob|(?:the )?(?:end|close) of (?:the )?(?:day|business)))\b/
  const clock = /\b(?:(?:at|by|before|around) (?:[01]?\d|2[0-3])(?::[0-5]\d)?(?![:\d])|(?:0?[1-9]|1[0-2])(?::[0-5]\d)? ?(?:am|pm))\b/
  const namedHour = /\b(?:at|by|before|around) (?:one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)(?! (?:minutes?|mins?|hours?|hrs?|days?))\b/
  const duration = /\b(?:in|within) (?:the next )?(?:[1-9]\d{0,2}|a|an|half an|one|two|three|four|five|six|seven|eight|nine|ten|fifteen|twenty|thirty|forty five|sixty|a couple of) (?:minutes?|mins?|hours?|hrs?|days?|business days?)\b/

  function followsThrough(line, goal) {
    const pledge = commitment.exec(line)
    const action = pledge ? line.slice(pledge.index + pledge[0].length) : ''
    if (goal === 'investigate') {
      if (/^(?:ok |sure )?(?:i am|we are) on it$/.test(line)) return true
      const current = line.match(/\b(?:i am|we are) (?:already )?(investigating|debugging|looking into|checking|reviewing|examining|working on|taking a look)\b/)
      const verb = investigation.exec(action)
      if (!current && !verb) return false
      const rest = current ? line.slice(current.index + current[0].length) : action.slice(verb[0].length)
      return (rest.startsWith(' and ') && response.test(rest.slice(5))) || issue.test(rest) || /^(?: (?:right now|now|immediately|today|right away|asap))?$/.test(rest)
    }
    if (goal !== 'update') return false
    // Evita atribuir el plazo de la investigación a la promesa de actualización.
    const combined = action && action.split(' and ').slice(1).find(part => response.test(part))
    const deadline = combined || line
    if (!(day.test(deadline) || clock.test(deadline) || namedHour.test(deadline) || duration.test(deadline))) return false
    if (/\b(?:you will hear from (?:me|us)|(?:i am|we are) (?:getting back to you|sending you an update)|^(?:please )?expect an update|you can expect (?:an update|to hear from (?:me|us)))\b/.test(line)) return true
    return response.test(action) || Boolean(combined)
  }

  // Un informe breve puede cubrir trabajo previo, próximos pasos y resultado.
  const technicalNoun = /\b(?:bugs?|issues?|problems?|errors?|payments?|checkout|login|code|pr|pull requests?|fix(?:es)?|patch(?:es)?|features?|tickets?|tasks?|tests?|testing|app(?:lication)?s?|services?|website|backend|frontend|back end|front end|apis?|project|build|deploy(?:ment)?|release|changes?|update|dashboard|reports?|scripts?|docs?|documentation|database|server|queries|query|integration|system|pipeline|migration|data|demo|prototype|screen|page|design|tool|endpoint|platform|module|incident|outage|refunds?|transactions?|timeouts?|performance|latency|component|hotfix|staging|production|logs?|orders?|flow|users?|customers?|process|version|software|it|this|that)\b/
  const completed = /\b(?:(?:i|we)(?: have| had)?|ive|weve|yesterday|last (?:week|night)|this morning) (?:just |already |finally |successfully |also )?(?:fixed|solved|resolved|patched|closed|debugged|tested|ran|wrote|built|created|developed|added|finished|completed|reviewed|checked|investigated|worked on|implemented|updated|shipped|pushed|released|deployed|merged|sent|redesigned|designed|improved|delivered|found|identified|made|automated|set up|helped|integrated|removed|repaired|optimized|optimised|changed|launched|refactored|handled|managed|led|rolled back)\b/
  const upcoming = /\b(?:(?:i|we) (?:will|plan to|want to|intend to|am going to|are going to|am planning to|are planning to|am about to|are about to)|(?:my|our|the) (?:next step|plan|goal|priority)(?: for today)? is to|today i (?:have to|need to)) (?:also |first |then |start to )?(?:test|retest|verify|release|run|ship|fix|resolve|work on|continue|finish|start|complete|review|check|validate|deploy|update|write|add|build|prepare|create|debug|implement|merge|push|monitor|investigate|debug|look into|send|develop|deliver|set up|document|present|share|improve|retry|roll out)\b/
  const scheduled = /\b(?:today|tomorrow|next|this (?:morning|afternoon|evening))\b/
  const inProgress = /\b(?:i am|we are) (?:testing|deploying|running|fixing|checking|reviewing|working on|finishing|releasing|updating|building|monitoring)\b/
  const resource = /\b(?:access|permissions?|rights|credentials?|a login|approval|the go ahead|feedback|a review|code review|the review|help|support|more time|time to|test data|a token|(?:the |a |my |our )?(?:test |staging |dev )?(?:servers?|database|environment|account|connection)|the logs|more details|qa|vpn|confirmation|a decision|a reply|an answer|a response)\b/
  function blocker(line, context) {
    if (/\b(?:do not|dont|didnt|no longer|wont|never|without) (?:really )?(?:need|want|require|have to|waiting)\b|\b(?:no blockers?|unblocked|already have|have access now|not blocked|not waiting|not a blocker|not needed|not required)\b/.test(line)) return false
    if (/\bneed to (?:test|check|review|deploy|update|fix|monitor|restart|build|debug|try)\b/.test(line)) return false
    const need = /\b(?:(?:i|we) (?:still )?(?:need|require|lack|am waiting for|are waiting for|am blocked by|are blocked by|am missing|are missing|dont have|do not have|have no|cant get|cannot get)|(?:my|our|the) (?:only )?blocker is|waiting for|blocked (?:by|on)|(?:can|could|would) you (?:please )?(?:give|grant|request|send|share|provide|help|unlock|enable|restore))\b/
    const denied = /\b(?:(?:i|we) (?:still )?(?:cannot|cant|can not|am unable to|are unable to) (?:access|connect to|reach|log in to|log into|sign in|sign into|get into|use)|access (?:is|was) denied)\b/.test(line)
    const access = /\b(?:access|permissions?|rights|credentials?|login|account|password|vpn|token|invite|invitation|key|licen[cs]e)\b/.test(line)
    if (context === 'map') {
      const map = /\b(?:map|files?|level|game build)\b/.test(line)
      return map && (denied || need.test(line) || /\b(?:can|could|may) i (?:get|have|access|download)\b/.test(line))
    }
    if (context === 'access' || context === 'resource') {
      if (denied) return true
      if (/\b(?:i|we) (?:still )?(?:need|require) (?:more )?(?:time|help|support)\b/.test(line)) return false
      const equipment = /\b(?:build|map|files?|controllers?|consoles?|computers?|laptops?|equipment|servers?|test data|game|device|connection|headset|software)\b/
      return need.test(line) && (access || (context === 'resource' && equipment.test(line)))
    }
    if (denied || (need.test(line) && (access || resource.test(line)))) return true
    return /\b(?:server|environment|database|vpn) is (?:down|unavailable|offline)\b/.test(line)
  }

  const profession = /\b(?:(?:software|web|full ?stack|front ?end|back ?end|java|python|javascript|js|react|angular|typescript|mobile|app|application|ai|cloud|data|devops|support|systems?|test|qa|network|it|platform|security|product|project|ux|ui|technical|database|senior|junior|lead) ){0,3}(?:engineer|developer|programmer|designer|analyst|architect|tester|manager|administrator|technician|specialist|team lead|coder)\b/
  const introduction = /\b(?:i am (?:currently )?working as|i am|i work as|my (?:current )?(?:job|role|position) is|ive worked as|i have worked as|ive been|i have been) (?:currently |now )?(?:an? |the )?(?:experienced |professional )?/
  function role(line) {
    const start = introduction.exec(line)
    if (start && line.slice(start.index + start[0].length).search(profession) === 0) return true
    return /\bi (?:work in (?:software|web development|tech|it|engineering|qa|data science)|(?:build|develop|design|write|create) (?:web |mobile |software )?(?:software|applications|websites|apps|apis|systems|code))\b/.test(line)
  }

  const badOutcome = /\b(?:errors?|incidents?|failures?|bugs?|issues?|problems?|costs?|complaints?|times?|latency|downtime|delays?|timeouts?|waiting|manual work|workload|crashes|duplicates?|failed payments?|duplicate charges?|wait|tickets?|mistakes?)\b/
  const goodOutcome = /\b(?:sales|revenue|reliability|uptime|speed|efficiency|satisfaction|performance|conversion|accuracy|coverage|quality|success|productivity|stability|security|retention|throughput|availability|usability|experience|accessibility|payments?|checkout|system|process|flow|app|service|platform)\b/
  function impact(line) {
    // Vincula cada cambio a su propio resultado antes de evaluar la dirección.
    if (/\band\b/.test(line)) return line.split(/\band\b/).some(part => impact(part.trim()))
    if (/\b(?:can|will|could|would|might|expected to|want to|hop(?:e|ing) to|wanted to|tried to|plan to|aim to|going to)\b/.test(line)) return false
    const less = /\b(?:reduced|cut|lowered|decreased|eliminated|prevented|avoided|removed|dropped|fell|went down|helped (?:to )?(?:reduce|cut|lower|eliminate)|fewer|less|halved|saved)\b/
    const more = /\b(?:improved|increased|raised|boosted|grew|went up|doubled|improves|increases)\b/
    return (badOutcome.test(line) && less.test(line)) ||
      (goodOutcome.test(line) && more.test(line) && !badOutcome.test(line)) ||
      /\b(?:made|became|is now|are now|was|were|works?|runs?|can now|now)\b.{0,85}\b(?:faster|better|more stable|easier|safer|more reliable|quicker|smoother)\b/.test(line) ||
      /\b(?:saved|saves) (?:us |them |our team )?(?:\d+|one|two|three|four|five|six|ten|several) (?:hours?|minutes?|days?)\b/.test(line)
  }

  function question(line) {
    const opening = /(?:^|\b(?:and|so|also|thanks|please|finally) )(?:how|what|when|where|which|who|why|does|do you|is there|are there|is your|is the|is this|are the|can i|could i|will i|would i|(?:can|could|would) you|id like to know|tell me (?:more )?about|i was wondering)\b/
    const subject = /\b(?:team|company|role|job|position|culture|onboarding|stack|technologies|tools?|languages?|salary|pay|vacation|benefits|support|time zones?|testing|test|process|features?|projects?|remote|hiring|next steps?|feedback|start|responsibilities|challenges?|work|working|hours?|schedule|engineers?|developers?|code reviews?|meetings?|clients?|products?|success|training|expectations?|deploy|releases?|collaborate|sprints?|typical day|first (?:week|month|year)|you use|opportunities|interviews?|growth)\b/
    return opening.test(line) && subject.test(line) && line.split(' ').length >= 3
  }

  function dutch(line, goal) {
    if (/\b(?:niet|geen|nooit|niks|niets|dont|not|no)\b/.test(line)) return false
    if (goal === 'greetNL') return /^(?:goed(?:e|en)? ?(?:middag|dag)|hallo|hoi|hey|dag|h[eé] welkom|welkom|goei(?:e|en)? ?(?:dag|middag))\b/.test(line)
    if (goal === 'repeatNL') return /\b(?:(?:kun(?:t)?|kan) (?:u|je|jij)|zou (?:u|je|jij)|wil(?:t)? (?:u|je|jij))\b.{0,65}\b(?:herhalen|nog (?:een )?(?:keer|eens|maals) zeggen|opnieuw zeggen|nogmaals zeggen|overdoen)\b/.test(line) ||
      /^(?:pardon |sorry )?(?:nog (?:een )?(?:keer|eens)|nogmaals|herhaal (?:het|dat)|zeg (?:het|dat) nog eens)(?: alstublieft| alsjeblieft| aub)?$/.test(line)
    if (goal === 'nameNL') {
      if (line === 'sam') return true
      const name = /\b(?:ik heet|mijn naam is|ik ben|mijn voornaam is|op naam van|mijn achternaam is|u kunt (?:me|mij)|je kunt (?:me|mij)) ([a-zà-öø-ÿ]{2,32})\b/.exec(line)
      return !!name && !/^(?:een|de|het|er|uw|jouw|mijn|mij|hem|haar|iemand|deze|blij|goed|ziek|boos|verdrietig|hongerig|moe|klaar|hier|daar|thuis|wie|wat|gast|aan|op|in|van|te|samengevat|sorry|dit|met|naam|en|gereserveerd|alstublieft)$/.test(name[1])
    }
    return goal === 'bookNL' && /\b(?:(?:ik|wij|we) (?:heb|hebben) (?:een |al |de |hier |online |gisteren |vandaag |eerder |kamer |gemaakt |hotelkamer |voor vandaag )*(?:reservering|boeking|gereserveerd|geboekt)|(?:er )?is een reservering op (?:mijn )?naam|mijn reservering staat op naam)\b/.test(line)
  }

  // La entrevista pide ambos valores con su dirección, no solo una mejora genérica.
  function reportedDrop(line) {
    const report = line.replace(/\bten\b/g, '10').replace(/\btwo\b/g, '2')
    if (!/\b(?:errors?|failed payments?|duplicate charges?|payment failures?)\b/.test(report)) return false
    if (/\b(?:increased|rose|grew|went up|more|will|could|would|might|plan to|hope to|want to|going to)\b/.test(report)) return false
    const change = /\b(?:from|down from) 10(?: (?:payment )?errors?)?(?: last week)? (?:down )?to (?:only |just )?2\b/.test(report)
    const comparison = /\b10\b.{0,32}\blast week\b.{0,24}\b2\b.{0,24}\b(?:now|this week)\b/.test(report)
    return change || comparison
  }

  // Comprueba la hora propuesta, no la hora original de la reunión.
  function reschedule(line, context) {
    const proposal = line.match(/^(?:(?:can|could|shall|may|would) (?:we|you|i) (?:please )?|lets |please |how about |what about )(?:(?:move|change|reschedule|push back|postpone|shift|delay)(?: (?:the |our |this |my )?(?:meeting|appointment|call|stand up|session|interview|demo|it|that))?|meet|talk|(?:have|do|make) (?:it|the meeting|our meeting|the call)) (.+)$/)
    const alternative = line.match(/^(?:would|does|will) (.+?) (?:work|be ok|be better)(?: for you)?$/) ||
      line.match(/^(?:how|what) about (.+)$/)
    if (!proposal && !alternative) return false
    const target = (proposal || alternative)[1].replace(/^from .+? to /, 'to ').replace(/^(?:to|for|until|till|at|on) /, '').replace(/^next (?=monday|tuesday|wednesday|thursday|friday|saturday|sunday)/, '')
    if (/^(?:from|another|a different|later|earlier)\b|\b(?:meeting|call|appointment|session|interview|demo)\b/.test(target)) return false
    if (context === 'threePM') return /^(?:(?:three|3)(?::00)?(?: ?pm| oclock| in the afternoon)?|15:00)(?: please| instead)?$/.test(target)
    const when = 'at ' + target
    return [day, clock, namedHour, duration].some(pattern => {
      const match = pattern.exec(when)
      return match && match.index <= 3
    })
  }

  function conversation(line, goal, context) {
    const prompt = line.replace(/^(?:(?:hi|hey|sorry|ok|okay|so|thanks|excuse me) )+/, '')
    const request = prompt.replace(/^(?:would you mind |(?:can|could|would|will) you (?:please |kindly )?|please )/, '')
    const asked = request !== prompt
    switch (goal) {
      case 'clarify':
        return (asked && /^(?:(?:give|show|tell|send|share|giving|showing|sharing)(?: me| us)? (?:an? |one |some |another )?(?:simple |quick |real )?examples?|clarify|explain (?:that|this|it|what you mean))\b/.test(request)) ||
          /^(?:(?:can|could|may) (?:i|we) (?:get|have|see)|do you have) (?:an? |another )?example\b|^what do you mean\b|^(?:an? )?example please$/.test(prompt)
      case 'priority':
        return /^(?:what|which)(?: (?:one|task|ticket|issue|bug|item|project))? (?:(?:should|do|can|must) (?:i|we) (?:do|start|work on|tackle|fix|finish|prioriti[sz]e|handle|pick up)(?: first| next| with|(?= please|$))|(?:comes|goes|is) first|(?:is|has|takes) (?:the |my |our )?(?:top |highest )?priority)\b/.test(prompt) ||
          /^(?:whats (?:the |my |our )?(?:top |highest )?priority|what would you like me to do first|what do you want me to do first)\b/.test(prompt)
      case 'handoff':
        return (asked && /^(?:(?:take|taking) over(?= (?:the |this |that |my )?(?:ticket|issue|case|task|request|it|please|for me)\b|$)|(?:take|taking|handle|cover|own|pick up|manage) (?:the |my |this |that )?(?:ticket|task|issue|case|request|it)\b)/.test(request)) ||
          /^(?:can|could|may) i (?:hand|pass|assign|transfer) (?:the |my |this )?(?:ticket|task|issue|case|it) (?:over )?to you\b/.test(prompt)
      case 'repeatEN':
        return (asked && /^(?:(?:repeat|repeating)(?: (?:it|that|this|your|the|what|please|yourself|more|again)\b|$)|(?:say|saying|read|go over) .+ (?:again|one more time|once more)\b)/.test(request)) ||
          /^(?:one more time|once more|again|say (?:that|it) again|repeat (?:that|it)) please$/.test(prompt)
      case 'review':
        return asked && /^(?:review|reviewing|check|checking|look (?:at|over)|take a look at|give me feedback on|go over) (?:my |the |our |these |this )?(?:new |latest )?(?:changes?|code|pr|pull request|patch|fix|work|commit|branch|diff)\b/.test(request)
      case 'reproduce':
        return (/^how (?:can|do|could|should) (?:i|we|you)\b/.test(prompt) || (asked && /^(?:tell|show|explain|share|send|give|walk)\b/.test(request)) || /^what (?:are|were) the steps\b/.test(prompt)) &&
          /\b(?:reproduce|replicate|recreate|trigger|make (?:it|this|that) happen|reproduction steps|steps to repro)\b/.test(prompt)
      case 'reschedule': return reschedule(prompt, context)
      case 'confirm':
        return /^(?:(?:just )?to (?:double check|confirm|make sure) )?(?:(?:is|was) (?:that|this|it|everything|my understanding) (?:right|correct|accurate|ok|okay)|am i (?:right|correct)|did i (?:get|hear|understand) (?:that|it|you|this) (?:right|correctly)|(?:can|could|would|will) you (?:please )?(?:confirm|verify)|please confirm|do i understand (?:that|you|this) correctly)\b/.test(prompt)
      default: return false
    }
  }

  function professional(line, goal, context) {
    switch (goal) {
      case 'past': return completed.test(line) && technicalNoun.test(line)
      case 'plan': {
        // Una promesa de avisar sobre el pago no describe por sí sola la tarea.
        const work = line.replace(/\b(?:update|inform|notify|contact) (?:you|her|him|them|mara|leo|alex|the team)\b|\bsend (?:you )?(?:an |the )?(?:update|status report|report|message)\b/g, '')
        return technicalNoun.test(work) && (upcoming.test(work) || (scheduled.test(work) && inProgress.test(work)))
      }
      case 'role': return role(line)
      case 'impact': return context === 'numbers' ? reportedDrop(line) : impact(line)
      case 'question': return question(line)
      case 'apology': return /\b(?:sorry|i (?:do )?apologi[sz]e|we (?:do )?apologi[sz]e|my apologies|our apologies|please accept (?:my|our) apolog(?:y|ies)|i regret (?:the|this))\b/.test(line) && !/\b(?:say|said|be|feel|are you|you are|youre|you should|to be) (?:really |very )?sorry\b/.test(line)
      default: return conversation(line, goal, context)
    }
  }

  root.judge = function judge(text, goal, context) {
    if (typeof text !== 'string' || text.length > 800 || typeof goal !== 'string') return false
    const request = Object.prototype.hasOwnProperty.call(objects, goal)
    const normalized = text.normalize('NFKC').toLowerCase()
      .replace(/[’‘`']/g, '')
      .replace(/\b(i|we|you) ll\b/g, '$1 will')
      .replace(/\b([ap])\.m\.?/g, '$1m')
      .replace(/\b(i|we|you)ll\b/g, '$1 will')
      .replace(/\bim\b/g, 'i am')
      .replace(/\b(?:i am|im) gonna\b/g, 'i am going to')
      .replace(/\bwere (?=going to|checking|looking|investigating)/g, 'we are ')
      .replace(/\b(?:no problem|no worries|no trouble)\b/g, '')
      .replace(/\bi was wondering if you could\b/g, 'could you')
      .replace(/\bno later than\b/g, 'by')
      .replace(/\bwould it be possible (?:for you )?to\b/g, 'could you')
      .replace(/\b(?:my|our) (?:test |user )?account is (?:locked|blocked|disabled)\b/g, 'i cannot access my account')
      .replace(/\b(?:i|we) need (?:you )?to unlock (?:my|our|the) account\b/g, 'i need account access')
      .replace(/\band (?:i|we) (?:will|can|am|are) /g, match => '. ' + match.slice(4))
      .replace(/[,\p{Pd}]/gu, ' ')
    // Una retractación explícita cancela la promesa que acaba de hacerse.
    if ((goal === 'investigate' || goal === 'update') &&
      /\b(?:actually|on second thought|but) +(?:i|we) (?:wont|will not|cant|cannot)(?: +(?:do (?:it|that)|after all))?\s*[.!?]*$/.test(normalized.trim())) return false
    return normalized.split(/[.!?;\n]+|\bbut\b/).some(sentence => {
      const line = sentence.trim().replace(/\s+/g, ' ')
      if (!line) return false
      if (context === 'reservation' && goal === 'nameNL') return /^(?:(?:op naam van|ik heet|mijn naam is|ik ben|de reservering staat op naam van) )?sam(?: alstublieft)?$/.test(line)
      if (goal.endsWith('NL')) return dutch(line, goal)
      if (goal === 'blocker') return blocker(line, context)
      if (goal === 'apology') {
        if (/\b(?:not|never) (?:really |very )?sorry\b/.test(line)) return false
        if (/\b(?:sorry|apologies|apologi[sz]e) (?:about|for)\b/.test(line) &&
          !/\b(?:wait|waiting|delay|delays|late|lateness|trouble|inconvenience|hold|taking so long|keeping you|took so long|that|this|it|mix up|confusion)\b/.test(line)) return false
      }
      if (goal === 'apology' && /^(?:(?:i am|we are) )?(?:so |very |really )?sorry\b/.test(line)) return true
      if (/\b(?:no|not|never|dont|wont|cant|cannot|wouldnt|couldnt|shouldnt|didnt|isnt|arent|without|unable|refuse|maybe|perhaps|if|unless|instead of)\b/.test(line)) return false
      if (context === 'logFile' && goal === 'logs' && !/\b(?:logs?|logfiles?|stack traces?|tracebacks?)\b/.test(line)) return false
      if (request) return requests(line, goal)
      if (goal === 'update' || goal === 'investigate') return followsThrough(line, goal)
      return professional(line, goal, context)
    })
  }
})(globalThis)
