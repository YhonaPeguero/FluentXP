const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')

const context = vm.createContext({})
vm.runInContext(fs.readFileSync(__dirname + '/matcher.js', 'utf8'), context)
const { judge } = context
let count = 0

function cases(goal, yes, no, context) {
  for (const [items, expected] of [[yes, true], [no, false]]) {
    for (const text of items) {
      assert.equal(judge(text, goal, context), expected, goal + ' → ' + String(text).slice(0, 100))
      count++
    }
  }
}

cases('logs', [
  'Could you send me the logs?', 'Can you please share the server logs?',
  'May I see the error message?', 'Please forward me a stack trace.',
  'Would you mind sending a screenshot?', 'What error are you seeing?',
  'How can I reproduce it?', 'Can you give me more details?', 'The logs, please.',
  'Please could you share the logs?', 'What is the error message?', 'I need the error code.', 'Could you describe the issue?', 'Please send the log file.'
], [
  "I'll find out what happened.", 'We will investigate what went wrong.',
  'I need to send the logs.', 'Could you review the error message?', 'logs', 'I saw logs', 'I will send you the logs', "Don't send me the logs.",
  'Can you delete the logs?', 'Could you please check the logs?', 'You have the logs.',
  'What is your favorite food? The logs.', 'Can you send the catalogs?', 'Can you send a receipt?'
])

cases('investigate', [
  'I’ll look into it.', 'I will investigate the issue.', 'Let me check.',
  "I'm checking the payment now.", 'We’ll review both transactions.',
  'No problem, I’ll take a look.', 'I am going to find out what happened.',
  'I will look into this and get back to you tomorrow.', 'I’ll investigate.',
  "I can't fix it yet, but I'll check your payment.", 'Let me see what happened.'
], [
  'Investigate the payment', 'Could you investigate it?', 'I checked already.',
  'I won’t look into it.', 'I will not investigate.', 'I might look into it.',
  'I will check my email.', 'I’ll look into the mirror.', 'I will investigate nothing.',
  'I will get back to you tomorrow.', 'You should check it.', 'I don’t know if I’ll investigate.'
])

cases('update', [
  "I'll get back to you tomorrow.", 'I will follow up by 5:30 p.m.',
  'We’ll send you an update within 30 minutes.', 'I will update you in an hour.',
  'I will investigate and I will update you in ten minutes.',
  'I will look into this and get back to you tomorrow.', 'I’ll let you know by noon.',
  'You’ll hear from me this afternoon.', 'I’ll keep you posted by the end of the day.',
  'I’ll call you back at 5.', 'I’ll give you an update on Monday.',
  'By 17:00, I’ll have an update for you.', 'I’ll email you no later than 6 pm.'
], [
  'I expect an update tomorrow.', 'I will investigate tomorrow and update you soon.',
  'Tomorrow.', 'Can you update me tomorrow?', "I'll update you soon.",
  "I'll look into it tomorrow.", "I won't get back to you tomorrow.",
  "I'll update the server tonight.", 'I will update you by 99:00.',
  'I will call you at 10:78.', 'I might get back to you in 10 minutes.',
  'I will get back to you. You can send the logs tomorrow.', 'I will send you the logs today.'
])

cases('receipt', [
  'Can you send me your receipt?', 'Could I have the transaction ID?',
  'Would you share your payment reference?', 'Please provide proof of payment.',
  'Do you have the receipt?', 'What is your transaction number?'
], [
  'I sent the receipt.', 'I will send you the receipt.', 'Could you cancel the payment?',
  'Please send the booking confirmation.', "Don’t give me your receipt.", 'Payment reference.'
])

cases('booking', [
  'What’s your booking reference?', 'May I have your reservation number?',
  'Please confirm your booking code.', 'Could you give me the confirmation number?',
  'Can you share your booking ID?', 'Your booking reference, please.'
], [
  'I have a booking.', 'Cancel your reservation.', 'Can I get the transaction ID?',
  "I don't need your booking reference.", 'Please send your reference.', 'Your booking code is 22.'
])

cases('unknown', [], ['Could you send the logs?'])
cases('__proto__', [], ['Please send me a receipt.'])
cases('logs', [], [null, undefined, {}, ' ', 'Could you '.repeat(100000) + 'send logs?'])
// Acepta tanto turnos por separado como la respuesta final completa.
const answers = [
  ['Could you send me the logs? I’ll look into it and get back to you tomorrow.', ['logs', 'investigate', 'update']],
  ['Could I get the order number? I’ll investigate and update you by noon.', ['receipt', 'investigate', 'update']],
  ['Yesterday I fixed the payment bug. Today I’ll test the fix. I need access to the test server.', ['past', 'plan', 'blocker']],
  ['I’m a software developer. I reduced payment errors. How does your team test new features?', ['role', 'impact', 'question']],
  ['I’m sorry about the delay. May I have your booking number? I’ll update you this afternoon.', ['apology', 'booking', 'update']],
  ['Goedemiddag, ik heet Sam. Ik heb een reservering. Kunt u dat herhalen?', ['greetNL', 'nameNL', 'bookNL', 'repeatNL']]
]
for (const [reply, goals] of answers) {
  for (const goal of goals) cases(goal, [reply], [])
}

cases('past', [
  'I fixed it.', 'Yesterday I fixed the payment bug.', 'I wrote the code.',
  'I’ve checked the logs.', 'Yesterday we tested the patch.', 'I worked on the payment service.',
  'I built a dashboard.', 'I helped customers with checkout.', 'I deployed the fix yesterday.'
], [
  'I will fix it tomorrow.', 'I did not fix the bug.', 'She fixed the bug.', 'Yesterday I ate.',
  'I never checked the server.', 'I would have fixed the issue.', 'The bug is fixed.', 'I need to deploy the fix.'
])
cases('plan', [
  'Today I’ll test the fix.', 'I plan to update the server.', 'We’re going to deploy the patch.',
  'I am testing the API today.', 'My next step is to review the code.', 'I’ll run the tests.',
  'I am going to test it.', 'We’ll deploy the changes tomorrow.'
], [
  'I need help.', 'I tested it today.', 'I won’t test the patch.', 'I’ll go home.',
  'Could you test it?', 'I’m going to bed.', 'I plan to order lunch.', 'I will not deploy it.'
])
cases('blocker', [
  'I need access to the test server.', 'We don’t have access.', 'I’m waiting for approval.',
  'The server is down.', 'I cannot reach the server.', 'Can you grant me access?',
  'I still need permissions.', "I’m blocked by the VPN.", 'My blocker is access to staging.',
  'I need help with the code.', 'I have no access to the environment.'
], [
  'No blockers.', 'I no longer need access.', 'I have access now.', "I don't need any help.",
  'I will deploy the server.', 'Everything is fine.', 'We are not blocked by the server.',
  'Access is not a blocker.', "I'm not waiting for feedback."
])
cases('role', [
  "I'm a software developer.", 'I am an engineer.', 'I work as a full-stack developer.',
  "I'm a senior Java developer.", 'My role is backend engineer.', 'I am a programmer.',
  'I build web applications.', 'I work in IT.', 'I am a QA tester.'
], [
  "I'm not a developer.", 'My friend is a software developer.', "I'd like to be an engineer.",
  'I work with software developers.', 'Are you a developer?', "I'm hungry.", 'Software developer.'
])
cases('impact', [
  'I reduced payment errors.', 'We cut checkout errors by 30%.', 'My team improved uptime.',
  'The app is now faster.', 'We saved three hours.', 'Our customers saw fewer delays.',
  'Payments became more reliable.', 'I improved the checkout flow.', 'It reduced downtime.',
  'We increased sales.', 'I made the payment process easier.'
], [
  'I increased payment errors.', 'I decreased sales.', "I didn't improve performance.",
  'I want to reduce errors.', 'I could have improved the site.', 'We did not reduce errors.',
  'We reduced test coverage.', 'I made a payment.', 'Payment errors are worse now.'
])
cases('question', [
  'How does your team test new features?', 'Can you tell me more about the role?',
  'What stack do you use?', 'How big is your team?', 'Is the role remote?',
  'What are the next steps?', 'Could you describe the company culture?',
  'Who would I work with?', 'What is a typical day like?'
], [
  'I like your team.', 'Team?', 'I know how the team works.', 'How are you?', 'I am a developer.',
  'Do you like my shirt?', 'What is the weather like?'
])
cases('apology', [
  "I'm sorry about the delay.", 'So sorry!', 'Sorry for keeping you waiting.',
  'I apologize for the wait.', 'We apologise for the trouble.', 'My apologies.', 'Please accept our apologies.'
], [
  'I’m not sorry.', 'I will not apologize.', 'You should say sorry.', 'Are you sorry?',
  'You need to apologize.', 'This is unfortunate.', 'We have no rooms.'
])
cases('greetNL', [
  'Goedemiddag.', 'Goedendag!', 'Hallo!', 'Goede middag.', 'Hoi, ik ben Frans.', 'Goedendag.', 'Goeiedag!'
], ['Goedemorgen!', 'Goedenavond!', 'Good morning!', 'Ik heet Hoi.', 'Dank u wel.', 'Buenas tardes.', 'Ik heb een reservering.'])
cases('nameNL', [
  'Ik heet Sam.', 'Mijn naam is Eva.', 'Ik ben Yhonatan.', 'Mijn voornaam is José.',
  'Hallo, ik ben Annemarie.', 'Ik heet Anne-Marie.', 'Ik ben Zoë.'
], ['Ik ben hier.', 'Ik ben een gast.', 'Ik ben niet Sam.', 'Mijn naam is...', 'Wat is uw naam?', 'Ik heet 54.', 'My name is Sam.'])
cases('bookNL', [
  'Ik heb een reservering.', 'We hebben een kamer geboekt.', 'Ik heb gereserveerd.', 'Ik heb een boeking.',
  'Wij hebben een hotelkamer gereserveerd.', 'Mijn reservering staat op naam van Sam.'
], ['Ik heb geen reservering.', 'Ik heb niet geboekt.', 'Mijn naam is Sam.', 'Heeft u een reservering?', 'Ik wil een kamer boeken.'])
cases('repeatNL', [
  'Kunt u dat herhalen?', 'Kun je het nog eens zeggen?', 'Zou u dat kunnen herhalen?',
  'Wilt u dat herhalen, alstublieft?', 'Nog een keer, alstublieft.', 'Sorry, nogmaals?', 'Kan je dat herhalen?'
], [
  'Ik kan dat herhalen.', 'Ik wil het niet herhalen.', 'Kunt u dat niet herhalen?', 'Herhalen.',
  'Can you repeat that?', 'Ik kan u helpen.', 'Kunt u mijn naam spellen?'
])
cases('constructor', [], ['Hello!'])
cases('toString', [], ["I'll get back to you tomorrow."])
cases('bookNL', [], ['Ik heb ' + 'een '.repeat(195) + 'appel'])
cases('impact', [], ['This is great.'.repeat(1000), 123, [], null])
cases('investigate', [
  "I'll check your reservation.", "I'll look into your booking.", "I'm checking the digital key.",
  "I can help investigate the issue.", "I'm on it.", "I'll check the booking email."
], ["I'll check my email.", 'I will check the weather.'])
cases('plan', ["I'll test the fix and update you by noon."], [])
cases('update', [
  "I'll test the fix and update you by noon.", "I'll update you at five.",
  "I’ll get back with you tomorrow.", "I'll call back in 15 mins.",
  "I'll be back with an update by 5:00 pm.", "I'll contact her this week."
], ["I'll check in two hours and update you soon."])
cases('role', ["I’m currently working as a JS developer."], [])
cases('past', [], ['I reduced payment errors.'])
cases('impact', ['I helped reduce payment errors.'], [])
cases('apology', ["I'm sorry I can't find your reservation."], [])
cases('blocker', ['My account is locked.', 'I need you to unlock my account.'], [])
cases('logs', ['Would it be possible to send me the logs?'], [])
cases('plan', ['I will update the server.'], [
  "I'll update you on the payment tomorrow.", "I'll update the team on the test tomorrow.",
  "I'll send you an update about the fix by noon."
])
cases('nameNL', ['Op naam van Sam.', 'De reservering staat op naam van Sofie.'], ['Op naam van mijn zus.'])
cases('blocker', [], ['I need to test the server.', 'I need to fix the database.'])
cases('role', ['I’m a full‑stack developer.', 'I’m a front‐end developer.', 'I’m a back‑end engineer.'], [])
cases('nameNL', ['Sam.', 'Sam!'], ['Ik ben ziek.', 'Ik ben boos.', 'Samengevat.'])
cases('bookNL', ['Ik heb gisteren een kamer gereserveerd.'], ['Ik heb gisteren geen kamer gereserveerd.'])
cases('investigate', ['I’ll debug the checkout issue.'], ["I'll check it. Actually, I won't.", 'I will debug the weather.'])
cases('update', ['You’ll hear from me before lunch.'], ["I'll update you by noon but I won't."])
cases('past', ['I pushed the hotfix to staging.'], ['I pushed the door.'])
cases('apology', ['Sorry for taking so long.'], ['Sorry about your dog.', 'Sorry, I am not sorry for the wait.'])
cases('impact', [
  'My changes cut loading times in half.', 'Payment errors went down from ten to two.'
], ['I increased errors and reduced sales.', 'I reduced uptime and increased errors.'])
cases('impact', [
  'Payment errors went down from ten to two.', 'I reduced payment errors from 10 to 2.',
  'Errors fell from ten to only 2.', 'We had ten payment errors last week and only two this week.'
], [
  'Errors fell from two to ten.', 'I reduced payment errors.', 'Errors increased from 10 to 2.',
  'Sales fell from ten to two.', 'I will reduce errors from ten to two.', 'Errors fell from 10 to 20.'
], 'numbers')
cases('blocker', [
  'I need access to the test server.', 'I can’t get into staging.', 'My account is locked.',
  'Could you unlock my account?', 'I need my credentials.'
], ['The server is down.', 'I need help.', 'I need more time.', 'I have access now.', 'I need more time to get access.'], 'access')
cases('blocker', [
  'I need the map files.', 'I don’t have permission.', 'I need access to the test server.',
  'I am missing the new game build.'
], ['I need more time.', 'The server is down.', 'I need help.', 'I already have access.'], 'resource')
// Pares de transferencia adicionales, separados de la batería de ajuste.
const transferPairs = [
  ['logs','Could we see the crash logs?','Please send the invoice.','logFile'],
  ['investigate','I will check your payment.','I will not look into the charge.'],
  ['update','I will call you at 6 pm.','I will call when I can.'],
  ['receipt','Please email me the receipt.','I found the receipt.'],
  ['past','I tested the new release.','We still need to test it.'],
  ['plan','I will retest the checkout.','I finished testing the app.'],
  ['blocker','Could you share the map files?','I need the test server.','map'],
  ['role','I’m a back‑end developer.','I need a developer.'],
  ['impact','The errors fell from 10 to 2.','Errors rose from 2 to 10.','numbers'],
  ['question','What tools does the team use?','I use these tools.'],
  ['apology','My apologies for the delay.','I am sorry about your car.'],
  ['booking','Please show me your reservation code.','I got my booking number.'],
  ['greetNL','Goedemiddag!','Tot morgen!'],
  ['bookNL','Ik heb een kamer geboekt.','Ik wil een kamer boeken.'],
  ['nameNL','Op naam van Sam, alstublieft.','Ik heet Peter.','reservation'],
  ['repeatNL','Kunt u het herhalen?','Ik herhaal het.']]
for (const [goal, yes, no, context] of transferPairs) cases(goal, [yes], [no], context)
cases('clarify', [
  'Could you give me an example?', 'Can you show us a simple example?', 'An example, please.',
  'Can I have an example?', 'Please explain what you mean.', 'What do you mean by that?'
], ['I gave you an example.', 'This is an example.', 'Could you send my ticket?', 'Do not give me an example.'])
cases('priority', [
  'Which task should I do first?', 'What should I work on first?', 'Which ticket comes first?',
  'What’s our top priority?', 'What should I start with?', 'Which one has the highest priority?'
], ['I finished my first task.', 'What time is it?', 'I have a priority.', 'What should I do about it?'])
cases('handoff', [
  'Can you take over the ticket?', 'Would you mind taking over this issue?', 'Could you handle my ticket?',
  'Can I assign this task to you?', 'Please take over.', 'Could you pick up this case?'
], ['I will take over the ticket.', 'Could you review the ticket?', 'Can you take over the world?', 'Do not take over.'])
cases('repeatEN', [
  'Could you repeat that, please?', 'Sorry, can you say it again?', 'Please repeat the last part.',
  'One more time, please.', 'Would you mind repeating that?', 'Could you go over that once more?'
], ['I will repeat that.', 'Can you repeat a task?', 'Please do not repeat that.', 'I heard you.'])
cases('review', [
  'Could you review my changes?', 'Can you check my code?', 'Please take a look at my PR.',
  'Would you mind reviewing the patch?', 'Could you give me feedback on this pull request?', 'Would you look over my fix?'
], ['I reviewed the code.', 'Can you change the code?', 'I need to check my code.', 'Can you review the menu?'])
cases('reproduce', [
  'How can I reproduce the issue?', 'How do we replicate this bug?', 'What are the steps to reproduce it?',
  'Could you show me how to recreate the error?', 'Can you share the steps to reproduce it?', 'How can I make it happen again?'
], ['I can reproduce it.', 'Can you reproduce the bug?', 'How can I fix it?', 'I failed to reproduce it.'])
cases('reschedule', [
  'Would three work for you?', 'What about next Friday?', 'Can we move the meeting to three?', 'Could we reschedule for Friday?', 'Can we meet at 15:30?',
  'Please move our call from two to four.', 'Let’s meet tomorrow.', 'Can we move it to 3 p.m.?'
], ['Can we move the meeting?', 'Can we move it to another time?', 'Can we meet later?', 'Can we move the meeting from 3?',
  'Can we move the Friday meeting?', 'Can we move it to 25:80?', 'The meeting starts at three.', 'Can we move the desk to three?', 'Can we cancel the meeting on Friday?'])
cases('confirm', [
  'Just to confirm, is that correct?', 'Is that right?', 'Could you confirm this?', 'Did I get that right?',
  'Am I correct?', 'Just to double-check, did I understand you correctly?'
], ['That is correct.', 'I confirm it.', 'I think I am right.', 'What is correct?'])

cases('reschedule', ['Can we meet at 3?', 'Can we move it from two to three?', 'How about 3 pm?'], [
  'Can we move it from three to four?', 'Can we meet at four?', 'How about 3:30?'
], 'threePM')
console.log(count + ' comprobaciones superadas')
