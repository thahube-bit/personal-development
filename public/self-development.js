const weeks = [
  "Start with intention|Define your direction~Write three things you want to improve this year. Choose the one that would make the biggest difference and write why it matters.|Notice your day~Write down yesterday's main activities from waking until bedtime. Circle one activity that helped and one that wasted time.|Choose one promise~Make one small promise you can keep today, such as reading two pages. Do it before your usual evening routine.|Remove friction~Prepare one item tonight that makes tomorrow's important habit easier, such as your notebook, clothes or prayer space.|Make a quiet plan~Write tomorrow's three priorities and identify when you will do the first one.|Keep your word~Complete one small commitment you have postponed. If it cannot be finished today, send an honest update and agree a next step.|Review week one~Review your six actions. Write one change you will keep, one obstacle and one adjustment for next week.",
  "Discipline through small actions|Start for five minutes~Choose a task you have avoided. Set a five-minute timer and begin without trying to finish everything.|Two-minute reset~Tidy one surface or one small workspace for two minutes, then return everything you need to its place.|Use a cue~Attach a useful action to an existing routine: after a regular daily activity, read one paragraph or review your plan.|Do the important thing first~Finish a small meaningful task before opening entertainment or social media today.|Practice stopping~Choose one discretionary activity and decide its stopping time beforehand. Stop when the time arrives.|Create a fallback~Write a smaller version of a habit for a busy day, such as one page instead of ten. Try that version if needed.|Check your consistency~Mark which actions you completed this week. Identify one cue that helped and repeat it tomorrow.",
  "Faith and intention|Set a sincere intention~Before a normal work or personal task, pause and make a sincere intention to do it well and benefit others.|Protect prayer time~Look at your own prayer schedule and plan a practical reminder or arrangement so you can fulfill your obligations on time.|Quiet gratitude~Write three blessings you are thankful to Allah for and one way you can use a blessing responsibly today.|Read and reflect~Read a short passage of Qur'an or a trusted translation. Write one personal reminder or question to study further.|Practice patience~When a small inconvenience happens today, pause before responding. Choose a patient, courteous response.|Private good deed~Do one helpful act without seeking praise, such as assisting a colleague or tidying a shared space.|Reflect and renew~Review a moment you handled well and a moment you want to improve. Make dua and choose one realistic next step.",
  "Time and priorities|Identify the essential~List the tasks on your mind. Circle the single task with the greatest benefit or consequence and begin it.|Time audit~For one hour of your day, notice what you actually do. Record it honestly and identify one unnecessary interruption.|Protect a focus block~Reserve 15 minutes for one important task. Silence avoidable notifications and work without switching tasks.|Create a not-now list~Write three low-priority tasks you will not do today. Give yourself permission to return to them later.|Batch small work~Group three short messages or administrative tasks into one focused session rather than checking them repeatedly.|Finish a loop~Close one unfinished task by completing it, scheduling it or notifying the right person.|Choose next week's focus~Review where time went this week. Choose one protected time block for next week and place it in your calendar.",
  "Digital discipline|Check your phone pattern~Check your device's screen-time report. Identify the app or period that takes more attention than you want.|Clean notifications~Turn off nonessential notifications from one distracting app, while keeping important work and safety alerts.|Make your home screen intentional~Move one distracting shortcut away from the home screen and place a useful tool where you can access it easily.|Read before scrolling~Read two pages of a book before your first discretionary social-media session today.|One screen at a time~For one meal or conversation, put your phone aside and give the person or activity your attention.|Digital evening boundary~Choose a realistic point before bedtime to stop discretionary scrolling. Set a reminder and follow it.|Digital reset review~Compare your attention today with the start of the week. Keep the change that helped most.",
  "Physical wellbeing|Take a comfortable walk~Take a short walk at a comfortable pace suited to your ability and surroundings. Notice how you feel afterward.|Pause and stretch gently~Take a short movement break during a long seated period. Choose comfortable movements and stop if anything hurts.|Water access~Keep drinking water accessible during your normal day and notice when you feel thirsty. Follow any personal medical guidance.|Make rest a priority~Identify your normal sleep opportunity and protect a realistic wind-down time tonight.|Prepare a balanced option~Choose or prepare a regular meal that includes foods you enjoy and a variety of nourishing ingredients. Avoid skipping meals to compensate for anything.|Check your work setup~Review your chair, screen and workspace. Make one simple adjustment for comfort without attempting unsafe equipment changes.|Review energy~Notice which daily routines supported your energy this week. Pick one gentle, sustainable routine to continue.",
  "Sleep and recovery|Record your routine~Note when you went to bed and woke up yesterday, without judging yourself. Identify one factor that influenced your rest.|Plan a wind-down~Choose a calming activity tonight, such as reading or writing a short journal entry, before your usual bedtime.|Protect your rest space~Make one small improvement to your sleeping area, such as removing clutter or reducing avoidable light or noise.|Close work mentally~Write tomorrow's first work task before leaving the day behind. Let the written plan hold it until tomorrow.|Take a real break~Spend five minutes during an appropriate break away from work messages and give yourself a quiet moment.|Notice tiredness~When you feel tired, identify whether you need rest, a break or help with workload. Choose one reasonable response.|Review the week~Write one rest habit that was possible in your schedule. Adjust tomorrow's plan to protect it.",
  "Emotional awareness|Name the feeling~Pause once today and name the emotion you are experiencing. Write what happened without calling yourself good or bad.|Separate fact from interpretation~Write a frustrating event as an observable fact. Then write your interpretation and one alternative explanation.|Pause before replying~When upset by a message or comment, wait briefly before responding. Draft a clear and respectful reply.|Notice body signals~During a stressful moment, notice tension or breathing without judging it. Take a comfortable pause and decide what you need.|Choose the next action~Identify one situation you cannot control and one small action within your control. Do the small action.|Speak kindly to yourself~Write what you would tell a friend facing your current challenge. Read it as advice to yourself.|Look for patterns~Review your emotional notes. Identify one recurring trigger and one helpful response you can practice.",
  "Communication basics|Listen without interrupting~During one conversation, let the other person finish. Summarize what you heard before responding.|Ask one better question~When a work request is unclear, ask one specific question about the expected outcome or deadline.|Use clear requests~Ask for something you need using a specific action, time and reason. Avoid hinting or assuming the other person knows.|Give a concise update~Write a three-sentence update: situation, action taken and next step. Use it for a suitable work or personal matter.|Clarify a misunderstanding~If something was misunderstood, calmly explain what you intended and ask what the other person understood.|Acknowledge a contribution~Thank someone for a specific action, explaining how their contribution helped.|Practice feedback~Write one communication habit you improved and one phrase you can use next time a conversation becomes difficult.",
  "Relationships and kindness|Check in with someone~Send a thoughtful message or call a family member or friend you have not contacted recently.|Give undivided attention~Spend ten minutes listening to someone important to you without checking your phone.|Small act of service~Offer one manageable helpful action to someone, without expecting something in return.|Express appreciation~Tell a family member, colleague or friend one specific quality or action you appreciate.|Respect a boundary~Notice a request you cannot reasonably meet. Respond honestly and respectfully, offering an alternative if possible.|Repair a small hurt~If you have made a mistake in an appropriate relationship, acknowledge your part and apologize sincerely without demanding forgiveness.|Make connection intentional~Plan one realistic way to spend time or communicate with someone you care about next week.",
  "Personal finances foundations|Know your money position~Open your money tracker and record today's available balances in the correct currencies. Do not include uncertain amounts as cash available.|Track one day~Record today's actual transactions, including small expenses. Use categories and check totals against receipts or your records.|Identify a spending pattern~Review recent purchases and identify one recurring optional expense. Decide whether it supports your priorities.|Plan a small savings action~Choose a realistic amount you can reserve after essentials and obligations. Record it as a goal, not as a promise to invest.|Separate needs and wants~Review five upcoming purchases. Classify essential needs, optional wants and items you can postpone.|Use a waiting rule~Before one nonessential purchase, wait until tomorrow if possible. Compare the cost with its expected usefulness.|Review your spending~Compare this week's recorded spending with your intention. Choose one adjustment for next week without blaming yourself.",
  "Financial clarity and values|Define financial freedom~Write what financial security means to you in practical terms, such as meeting essential expenses and handling emergencies.|List obligations~List recurring bills and obligations, their due dates and currencies. Set a reminder for an upcoming payment.|Set an emergency goal~Estimate one month of essential expenses using actual records. Use that as a reference for a realistic emergency savings goal.|Review subscriptions~Check recurring payments and decide whether one service is still useful. Cancel only if you understand the terms and consequences.|Compare total cost~For one planned purchase, compare purchase price, delivery and ongoing costs. Write the option that best fits your needs.|Set values boundaries~Write two financial principles you want to follow, such as avoiding impulsive speculation or choosing arrangements consistent with your faith.|Summarize your monthly plan~Write an achievable plan for essential expenses, savings and optional spending. Keep uncertainty visible and adjust as information changes.",
  "Learning habits|Choose a useful subject~Select one specific skill you want to understand better. Find a trusted resource and write the first question you want answered.|Read actively~Read a short passage and write a summary in your own words without looking at it afterward.|Use recall~Recall three ideas from yesterday's learning before checking the material. Correct what you missed.|Explain to a beginner~Explain one work or study concept in plain English, as if teaching a new colleague.|Practice an example~Work through a small fictional example that illustrates a concept you learned. Write what the example demonstrates.|Create a learning note~Record one concept, one example and one question. Organize it somewhere you can find again.|Review and choose~Review the notes you made this week. Select one concept to revisit and one new topic for next week.",
  "Decision-making|Write the decision~Describe one small decision you face in a single sentence. Identify the deadline and what matters most.|List realistic options~Write at least two feasible options for that decision, including delaying if it is practical. Avoid treating the first idea as the only choice.|Check the evidence~List what you know, what you assume and what you need to verify. Check one assumption using a reliable record or person.|Consider consequences~For two options, write the possible benefits, costs and risks. Consider who else may be affected.|Think one week ahead~Imagine the practical consequences of the decision in a week. What would you need to manage?|Decide a small step~Choose a reversible next step where possible. Record why it makes sense and what would cause you to reconsider.|Review the outcome~Revisit a recent decision. Note whether the result matched your reasoning and what you would improve rather than judging only the outcome.",
  "Confidence and self-respect|Recognize evidence~Write three things you have successfully learned or handled. Include specific evidence rather than general praise.|Do one brave small task~Choose an appropriate task you have been avoiding because of uncertainty. Take the first safe step, such as asking a question.|Practice a clear introduction~Say aloud a short introduction describing your role, skills and what you want to learn. Repeat it until it feels natural.|Ask for feedback~Ask a trusted person for one specific suggestion about an area you want to improve.|Accept imperfection~Complete a low-stakes task to a reasonable standard instead of endlessly polishing it. Notice what you learned.|Express a view~In a suitable discussion, share one reasoned opinion respectfully. Be willing to listen and revise it.|Reflect on courage~Write one action you took despite uncertainty this week. Identify the next small challenge you can approach.",
  "Work professionalism|Prepare a daily brief~Write three facts about today's work, two priorities and one issue that needs follow-up.|Improve one record~Check one routine work record for missing dates, units, owners or status. Correct it using verified information and approved procedures.|Send a useful update~Provide an appropriate status update to a colleague or manager: progress, issue, next action and timing.|Check one commitment~Review one task assigned to you and confirm the due date and expected outcome. Notify the owner if a delay is likely.|Organize your handover~Write a brief handover for one outstanding task, including its current condition, responsible person and next authorized step.|Recognize good work~Give a colleague specific, sincere recognition for a useful contribution.|Review your week~Identify one professional action that improved reliability or communication. Make it a repeatable practice.",
  "Leadership foundations|Define responsibility~Write a small responsibility you own and what a successful result looks like. Identify where your authority ends.|Delegate clearly~For an appropriate routine task, agree the expected result, deadline and follow-up with a competent colleague. Respect their authorization.|Ask before solving~When someone brings a problem, first ask what they observed and what they have already tried. Listen before offering direction.|Give constructive feedback~Prepare a short feedback statement describing a specific behaviour, its impact and a constructive next step.|Review a team obstacle~Identify one recurring obstacle for your team. Ask a colleague what would help and record one feasible improvement.|Follow up with respect~Check progress on an agreed action without blaming. Ask whether support or clarification is needed.|Reflect on leadership~Write one way your behaviour influenced someone positively and one improvement for the next week.",
  "Organization and environment|Clear one drawer~Sort a small drawer or shelf into useful items, items to relocate and items to discard or donate responsibly.|Make a place for essentials~Choose a consistent place for commonly misplaced items, such as keys, documents or chargers.|Reduce paper clutter~Process five papers: file, act, recycle where appropriate or organize for follow-up.|Sort your files~Rename and organize five personal digital files so their information is easier to find. Do not delete essential records.|Create a simple checklist~Write a three-step checklist for a frequently repeated low-risk personal activity.|Prepare tomorrow's space~Set up your reading, work or prayer area for the next routine. Remove one unnecessary distraction.|Inspect the change~Notice which organizational change saved time. Keep it and choose another small area to improve.",
  "Handling stress|Identify your stressors~Write the three things occupying your mind. Sort them into things you can influence and those you cannot.|Make one task smaller~Take a demanding task and split it into a first step that can be completed in ten minutes.|Use a calm pause~When workload feels heavy, take a brief comfortable pause, then choose the next safe action.|Ask for support~Tell a trusted person about one manageable difficulty and ask for a specific kind of support.|Schedule a worry review~Write a concern down and set aside a short time to think about practical next steps rather than repeatedly revisiting it all day.|Protect a break~Take an appropriate break away from work messages or unnecessary noise. Return to one priority afterward.|Review your response~Identify one stressful moment that you handled more deliberately. Choose an approach to practice again.",
  "Character and integrity|Identify your values~Write three qualities you want to be known for and one observable behaviour for each.|Keep information honest~In a suitable update today, clearly separate confirmed facts from estimates. Correct any misunderstanding you notice.|Follow through~Complete one small promise or communicate honestly if you cannot. Make a clear replacement commitment if needed.|Respect confidentiality~Review how you handle personal or work records. Secure one item or remove one inappropriate sharing risk according to policy.|Admit one mistake~If you notice a mistake in something you own, acknowledge it promptly and take an appropriate corrective step.|Do good when unseen~Complete a useful task without advertising it or expecting praise.|Reflect on values~Choose one action from the week that matched your values. Write how you will repeat it.",
  "Reading and thinking|Select a passage~Read a short passage from your current book and identify its main idea in one sentence.|Question the author~Write one claim from the passage and one question about its reasoning or evidence.|Find an application~Identify one situation in your life where the idea may be useful. Write a small action to test it.|Compare ideas~Compare today's reading with an idea from another book or experience. Note one similarity and one difference.|Write from memory~Close the book and write three ideas you remember. Reopen it to check and improve your summary.|Discuss an idea~Explain a useful book lesson to a friend or write a clear explanation if conversation is not possible.|Keep a reading record~Add one useful insight to your notes, with its book and chapter or page. Choose one idea to revisit next week.",
  "Practicing patience|Notice impatience~Notice one moment when you wanted an immediate result. Write what you were waiting for and what you could control.|Allow a pause~During a small frustration, pause before acting and choose a response that protects the relationship or task.|Practice waiting~For a nonessential decision, allow a short period to think rather than acting on the first urge.|Accept a delay~If something takes longer than expected, update your plan and inform the relevant person instead of reacting impulsively.|Focus on process~Choose an important long-term goal and complete one small step. Do not judge progress only by immediate results.|Use encouraging words~Respond kindly to someone learning or making a minor mistake. Offer specific help if appropriate.|Review patience~Write a situation where patience improved the outcome or could have improved it. Choose a cue for next time.",
  "Better boundaries|Identify a boundary~Write one situation where you often accept more than you can reasonably handle. Describe a respectful limit.|Say no politely~Decline a low-priority request you cannot reasonably fulfill. Explain briefly and offer an alternative if appropriate.|Protect focused work~Agree a suitable time to handle nonurgent interruptions and reserve a short block for your current priority.|Respect others' time~Before contacting someone about a nonurgent matter, consider their working hours or existing commitments.|Separate work and rest~Choose an appropriate boundary for routine work communication outside your responsibilities and communicate it if needed.|Check your commitments~Review today's commitments and identify one you should reschedule or clarify.|Practice a balanced response~Write a sentence you can use to set a clear boundary respectfully. Keep it ready for next week.",
  "Managing urges and habits|Notice a trigger~Identify one trigger for a habit you want to change. Record the situation and feeling without judging yourself.|Change the cue~Make one practical environmental adjustment that reduces exposure to the trigger, such as moving a distracting app.|Delay the impulse~For a discretionary urge, wait five minutes and do a neutral alternative, such as walking or reading. Decide calmly afterward.|Plan a replacement~Choose a small constructive activity you can do when a familiar trigger occurs. Practice it once today.|Seek encouragement~Share a manageable habit goal with a trusted person if comfortable, and ask for supportive encouragement rather than punishment.|Reset after a setback~If you have a setback, write what contributed and one step you can take now. Resume your plan without shame.|Review what helped~Review the week's notes, identify the most helpful response and preserve it. Consider professional support if a problem is difficult to manage alone.",
  "Saving and spending decisions|Set one savings purpose~Name a specific future need or goal and write the amount and target date using realistic information.|Review a savings transfer~Check whether your planned savings contribution fits current obligations. Make or schedule a suitable transfer only if affordable.|Identify hidden costs~Review one frequent purchase for associated delivery, fees or recurring costs. Record its actual total.|Plan a purchase~Write what you need, budget limit and alternatives before shopping. Avoid buying a substitute solely because of advertising.|Use a spending pause~Delay one nonessential purchase and revisit it after reviewing your priorities.|Check progress honestly~Compare savings recorded this month with your target. Identify the reason for any difference and one practical adjustment.|Celebrate restraint constructively~Notice one purchase you thoughtfully delayed or chose well. Use the insight to guide future decisions rather than restricting ordinary essentials.",
  "Gratitude and contentment|Notice ordinary blessings~Write three ordinary things you appreciated today, such as a useful conversation or a comfortable place to rest.|Express gratitude~Thank someone who contributes to your daily life, mentioning their specific effort.|Use what you have~Choose one item, tool or resource you already own and use it instead of seeking an unnecessary replacement.|Reduce comparison~When you catch yourself comparing your life to someone else's, write one meaningful personal goal and a step toward it.|Give thoughtfully~Choose a manageable act of generosity within your means, whether time, assistance or a suitable charitable contribution.|Enjoy without distraction~Spend ten minutes enjoying a simple activity without looking for another activity or checking your phone.|Review contentment~Write what brought satisfaction this week that did not require buying something new.",
  "Resilience and growth|Recall a challenge~Write about a past challenge you handled and one skill or person that helped you get through it.|Identify a lesson~Choose a recent disappointment and describe one lesson you can use without pretending the difficulty was good.|Prepare a fallback plan~For an upcoming routine, write a smaller version you can do if circumstances change.|Do a manageable challenge~Choose one unfamiliar but safe learning task. Try it briefly and record what you discovered.|Ask for advice~Seek specific advice from a trusted person about a challenge you are working through.|Restore your routine~Resume one useful routine you have neglected, beginning with a manageable version today.|Reflect on progress~Identify one way you recovered from disruption this week. Write what support or adjustment helped.",
  "Personal planning|Review your goals~Open your goals list and select three priorities for the next month. Remove or defer goals that no longer fit.|Define a measurable result~Turn one goal into an observable result, such as completing a set of lessons or saving a realistic amount.|Break it down~Divide one goal into three milestones and identify the first small action.|Schedule a milestone~Place a suitable time in your calendar for the first milestone. Confirm it fits existing commitments.|Identify dependencies~Write what information, resources or people you need before you can progress. Contact one relevant person if appropriate.|Track one action~Complete a step toward your goal and record evidence, such as a note, count or completed task.|Review the plan~Check whether your milestones remain realistic. Adjust the plan while keeping the purpose clear.",
  "Problem-solving|Define a problem clearly~Write a problem you face as a specific gap between what happens now and what you want instead.|Find the cause~List possible contributing factors and distinguish what you have evidence for from what you are guessing.|Generate alternatives~Write three reasonable ways to address a small problem. Include doing nothing temporarily if appropriate.|Choose criteria~Compare the options by time, effort, cost, benefit and risk. Select criteria relevant to your situation.|Try a small test~Try a safe reversible action to test your preferred option. Record what you expected.|Evaluate the test~Compare the observed result with your expectation. Explain whether to keep, modify or abandon the approach.|Capture the method~Write the problem, evidence, options, decision and result. Save the note as a reusable example.",
  "Professional learning at work|Choose a system to understand~Select a resort engineering system you want to learn about and identify its approved manual or training material.|Draw a conceptual map~Sketch the main service components from approved records or fictional data. Do not inspect or operate hazardous equipment for this task.|Learn a term~Choose one technical term from a trusted training resource and explain it in your own words.|Ask a qualified person~Prepare one thoughtful question for a competent colleague about how a system supports service reliability.|Review a record~Use a permitted maintenance record to understand how evidence supports decisions. Keep confidential information protected.|Share a useful insight~Explain one verified concept to a colleague in an appropriate discussion, within your competence.|Review your learning~Write one new skill, one limitation in your understanding and one next training step.",
  "English in daily life|Speak three sentences~Describe your day aloud in three clear English sentences. Listen to yourself and improve one sentence.|Build practical vocabulary~Choose two English words from your reading or work. Write their meanings and one useful example for each.|Write an update~Draft a short English work update explaining what happened, what you did and the next action.|Listen actively~Listen to a short, suitable English clip and repeat one sentence clearly. Write what it means.|Practice a polite request~Write and say a concise request using a clear action and deadline, then revise it for courtesy.|Read aloud~Read a short book paragraph aloud at a comfortable pace. Focus on clarity rather than rushing.|Review your English~Compare an older sentence with today's writing. Correct one repeated error and record one phrase to practice.",
  "Financial resilience|Review emergency readiness~Check your emergency savings goal and current available amount. Estimate how much progress you have made without moving money impulsively.|Check account records~Review a recent statement or transaction list for errors and unidentified charges. Follow official channels for any concern.|Secure a financial record~Organize one important account or payment record in a secure place. Do not share passwords or private financial information.|Plan an irregular expense~Name an expected nonmonthly expense and estimate a realistic contribution over the time available.|Identify financial risks~List one financial risk you can reduce, such as unnecessary fees or poor recordkeeping. Take one safe practical step.|Learn before committing~Read the terms of a financial product or arrangement you are considering. Write questions for qualified advice before deciding.|Review preparedness~Write one way you strengthened financial resilience this week and one next step that fits your situation.",
  "Generosity and community|Notice a need~Identify a small need in your family, workplace or community that you can reasonably help with.|Offer your time~Spend a manageable amount of time helping someone with a suitable task, with their permission.|Share useful knowledge~Explain a useful skill or resource to a person who wants to learn it. Avoid sharing restricted work information.|Support a shared space~Help keep a shared area clean or organized, following local rules and safety requirements.|Give within your means~Choose an appropriate act of generosity without neglecting your own obligations or essential needs.|Encourage someone~Offer a specific, sincere word of encouragement to someone making an effort or learning something new.|Review service~Reflect on which act benefited someone and how to make kindness a sustainable habit.",
  "Conflict resolution|Describe the issue neutrally~Write a disagreement in terms of observed actions, not assumptions about intentions.|Understand the other view~Ask or consider what the other person needs from the situation. Listen without immediately arguing.|Name the shared goal~Identify one outcome both parties might value, such as completing work safely or maintaining respect.|Use an I statement~Draft a calm sentence explaining your observation, concern and requested action without attacking character.|Suggest a solution~Offer a practical compromise or next step if it is appropriate and safe. Confirm what is agreed.|Seek appropriate help~If a concern cannot be resolved directly, identify a suitable supervisor, trusted person or formal reporting route.|Reflect on conflict~Write what helped the discussion and one phrase to avoid in your next disagreement.",
  "Creativity and opportunity|Collect ideas~Write five small ideas that could improve your work, personal life or community without buying anything.|Explore one idea~Choose one idea and describe who it helps, the problem it addresses and a simple benefit.|Sketch a solution~Draw or write a simple prototype of your idea using paper or sample data.|Ask for feedback~Show your low-risk prototype to a trusted person and ask what they find useful or confusing.|Improve one detail~Use the feedback to refine one part. Focus on the useful outcome rather than adding more features.|Test without commitment~Try a small safe experiment with no significant spending or risk. Record what you learned.|Decide the next step~Choose whether to continue, revise or set aside the idea. Write your reasoning.",
  "Healthy routines at work|Prepare for a busy day~Plan your work responsibilities, breaks and ordinary meals so you can meet your needs during a busy day.|Check comfort~Notice one uncomfortable routine at work and make a safe, approved adjustment or request appropriate support.|Take a movement break~At a suitable break, take a short comfortable walk or gently change position if able.|Respect safe limits~Identify a situation where you should ask for qualified help rather than attempting a task beyond your authorization.|Protect a meal break~Take a reasonable meal break when duties permit. Give yourself time to eat without unnecessary distractions.|End work deliberately~Before leaving, record unfinished tasks and handover needs so you can rest without holding every detail in your mind.|Review sustainability~Identify one work routine that helped your wellbeing and reliability. Plan to maintain it next week.",
  "Developing better judgment|Check first impressions~When you form an opinion about a situation, write what supports it and what might contradict it.|Look for a missing perspective~Ask what another person might know that you do not. Seek their input where appropriate.|Distinguish correlation~Find two things that occurred together and write why that alone may not prove one caused the other.|Check a source~Before sharing a claim, confirm it with a reliable source or record. Avoid forwarding uncertain information as fact.|Consider the downside~For a small decision, imagine what could reasonably go wrong and how you would prevent or manage it.|Revise an opinion~Choose one belief about a low-stakes topic. Update it if credible evidence changes your understanding.|Review reasoning~Write the strongest reason for a decision you made and one uncertainty that remains.",
  "Personal accountability|Review promises~List commitments you made this week. Identify any that need an update or follow-up.|Measure an action~Choose one useful habit and record its actual completion rather than estimating your consistency.|Correct course~Identify one goal where your actions differ from your intention. Choose a manageable change for today.|Own a result~Describe a situation where your action contributed to an outcome. Acknowledge both what you did well and what you could improve.|Ask for honest feedback~Ask a trusted person for one specific observation about a commitment or behaviour you are working on.|Follow up~Complete one corrective action from an earlier review or communicate a realistic new date.|Review responsibility~Write one example of taking responsibility without blaming yourself or others unnecessarily.",
  "Relationships with family|Reach out intentionally~Ask a family member how they are doing and listen to the answer without rushing to advise.|Plan shared time~Arrange a small mutually convenient activity, meal or conversation with someone close to you.|Share a responsibility~Offer help with one household or family task that you can manage today.|Express affection respectfully~Tell someone close to you one specific thing you appreciate about your relationship.|Discuss a goal together~Share a personal goal with a family member if appropriate. Ask about their needs and how you can support each other.|Handle disagreement gently~If a disagreement arises, choose a calm time to speak. Focus on the issue rather than attacking character.|Reflect on connection~Identify one action that strengthened a relationship this week and plan when to repeat it.",
  "Career direction|Identify a future role~Write the role you aspire to and three skills or responsibilities important to it.|Compare current skills~List two skills you already demonstrate and two you want to strengthen. Be honest about experience and qualifications.|Collect portfolio evidence~Record one permitted work achievement with context, your contribution and a measurable outcome where available.|Choose a learning resource~Select a trusted professional resource relevant to a gap. Read a short section and record one insight.|Practice presenting yourself~Write a concise explanation of your role and one achievement. Say it aloud in clear English.|Ask for mentoring~Ask a suitable colleague or mentor one focused question about developing toward your target role.|Plan the next month~Choose one training activity and one practical, authorized opportunity to develop a skill. Set a realistic review date.",
  "Responsible ambition|Clarify your motivation~Write why a goal matters beyond money, status or praise. Identify the benefit to yourself and others.|Choose meaningful progress~Take one action toward a goal that creates real skill or value rather than merely looking productive.|Compare trade-offs~Review one ambition against time, relationships, health and obligations. Make a plan that respects important responsibilities.|Avoid unnecessary competition~When comparing yourself with others, identify a skill you can improve rather than trying to match someone else's timeline.|Recognize progress~Write one improvement from the past three months and the habits that contributed to it.|Define enough~Choose a realistic definition of success for a current goal. Avoid endlessly increasing the target without considering why.|Review your direction~Check whether your ambition still matches your values. Adjust one priority where necessary.",
  "Handling change|Name the change~Describe one recent or upcoming change and write which parts are known and which are uncertain.|Find stable routines~Identify two routines you can maintain even while circumstances change. Practice one today.|Make a flexible plan~Write a basic plan and a fallback option for one task affected by uncertainty.|Learn something new~Read or ask a question about an unfamiliar aspect of the change. Record useful facts.|Communicate early~Tell a relevant person about a change affecting an agreed task and confirm expectations.|Practice acceptance~Write one part of the change you cannot control and one helpful action you can take.|Review adaptation~Notice how your response has changed. Keep the adjustment that made the situation easier to manage.",
  "Financial habits and long-term thinking|Review a long-term goal~Look at one savings or financial security goal and compare actual progress with your plan.|Protect essentials~Identify essential obligations before allocating optional spending. Adjust your plan to fit available resources.|Check the terms~Read the fees, obligations or restrictions of one account or service you already use. Ask the provider or qualified adviser if anything is unclear.|Avoid impulsive risk~Identify one tempting high-risk or unclear financial opportunity. Do not commit today; write what you would need to verify first.|Think in years~Choose one recurring expense and estimate its yearly cost using your actual payment amount. Compare that with the benefit.|Plan a sustainable contribution~Review a regular savings amount after essential commitments. Adjust it if income or expenses change.|Review financial values~Check whether your habits support your personal and faith-based financial principles. Seek qualified guidance for uncertain decisions.",
  "Building productive relationships|Offer clear support~Ask a colleague what would help them complete an agreed task. Offer only assistance you can realistically provide.|Share credit~When discussing a good outcome, acknowledge the people who contributed to it.|Learn another perspective~Ask someone in another department how an Engineering decision affects their work.|Make an introduction~Where appropriate, connect two people who could help each other, with their permission.|Build trust through follow-up~Send a promised update or complete a small responsibility on time.|Show respect in disagreement~Respond to a differing view with a question and a reasoned explanation rather than dismissal.|Maintain your network~Plan a respectful check-in with one colleague, mentor or friend next week.",
  "Meaningful leisure|Choose restorative leisure~Spend ten minutes on a nonwork activity you genuinely enjoy, rather than automatically scrolling.|Explore an interest~Read, draw, listen or learn something unrelated to your ordinary duties that interests you.|Spend time outdoors~If safe and suitable, spend a short period outdoors and notice the surroundings without rushing.|Connect through a hobby~Share a suitable leisure activity with a friend or family member, or plan one for another day.|Use leisure intentionally~Choose when a leisure activity starts and ends so it fits your responsibilities and rest.|Enjoy what is available~Find a simple enjoyable activity using resources you already have.|Review your balance~Notice which activities left you refreshed and which felt draining. Choose one restorative option for next week.",
  "Building systems|Identify repetition~Choose a small task you do repeatedly. Write the steps and identify where delays or mistakes occur.|Simplify one step~Remove unnecessary duplication from that routine, without removing safety or quality controls.|Create a template~Make a short reusable template for a routine note, plan or status update.|Set a reminder~Create a suitable reminder for a task you often forget. Confirm it does not interrupt important responsibilities.|Test your system~Use the checklist or template once. Record where it helped and where it needs improvement.|Review and adjust~Simplify one confusing part and check whether the updated version is easier to use.|Document the improvement~Record the old process, the change and the observed benefit. Keep the effective version.",
  "Deepening spiritual habits|Reflect on sincerity~Write why an important responsibility is meaningful to you. Renew your intention to act with honesty and kindness.|Make space for worship~Review today's commitments and organize them around your own worship obligations and appropriate rest.|Practice remembrance~Set aside a brief suitable time for personal remembrance of Allah or dua, in a way consistent with your practice.|Apply a verse's meaning~Read a short trusted Qur'an translation and identify one value you can practice. Refer religious uncertainties to qualified guidance.|Seek forgiveness and repair~Reflect privately on a mistake, ask Allah for forgiveness and take a suitable corrective action where possible.|Choose compassion~Respond patiently to a person who is struggling or has made a minor mistake. Offer help where appropriate.|Review spiritual consistency~Record one practice you maintained and one adjustment you can make tomorrow without harsh self-judgment.",
  "Reviewing habits intelligently|Audit your current habits~Look at your Habit Tracker and identify which habits are consistently completed and which are not.|Check habit difficulty~Choose a habit you often miss. Identify whether time, location, energy or unclear expectations are barriers.|Adjust the environment~Change one practical cue to make the habit easier, such as preparing materials in advance.|Use the smallest step~Define a manageable version of your habit for a busy day and complete it if needed.|Link to existing routine~Attach a new small constructive action to a routine you already perform consistently.|Avoid all-or-nothing thinking~If a habit is missed, identify the next opportunity to resume it. Do not discard the whole week.|Review data and adapt~Use actual check-ins to decide one habit adjustment rather than relying on a feeling of failure.",
  "Managing information|Create a reading queue~List three useful articles, books or learning resources you want to study and choose the next one.|Remove low-value input~Mute or unfollow one source that repeatedly distracts you or adds little useful information, while keeping important notices.|Summarize a source~Read one trusted source and write its main point, evidence and one uncertainty.|Organize reference notes~File a useful note by topic and date so you can find it later.|Check before sharing~Verify a claim before forwarding it. If uncertain, choose not to share or clearly label it as unverified.|Choose a focused learning session~Spend ten minutes studying one topic without switching among unrelated sources.|Review what you consume~Identify one information habit that improved understanding and one you want to reduce.",
  "Developing courage and initiative|Identify a useful initiative~Write one manageable improvement you could propose at work or home. Explain who would benefit.|Gather information~Ask an appropriate person for one fact or constraint relevant to your idea.|Prepare a small proposal~Write a short proposal stating the problem, suggested action, possible benefit and information still needed.|Seek approval when required~Share the proposal through an appropriate channel. Do not start work requiring authorization before receiving it.|Take an authorized step~Carry out one approved low-risk action or continue gathering information if approval is pending.|Evaluate feedback~Review comments on your idea and improve one part. Separate constructive criticism from personal judgment.|Review initiative~Write what you learned from taking action and which next step is appropriate.",
  "Preparing for future setbacks|Identify a likely obstacle~Choose one challenge that could disrupt your routine next month. Describe when it is most likely to happen.|Prepare a fallback~Write a simple fallback for a busy day, such as reducing a study task to a manageable minimum.|Keep resources available~Prepare one useful item or record that would make recovery easier if your routine is interrupted.|Clarify support~Identify a trusted person or appropriate support service you could contact if a difficulty becomes hard to manage.|Practice a reset~Choose a neglected small task and restart it today, without trying to make up for all missed days.|Review a prior setback~Identify what helped you resume progress after a previous disruption. Write one practice to keep.|Make a recovery plan~Write three safe steps for restarting a routine: pause, choose a small action and resume the next opportunity.",
  "Year-end foundations review|Review your first goal~Read the goals you wrote at the start or choose the oldest available note. Describe how your priorities have evolved.|Check your discipline~Review completed actions and identify two routines that became easier to maintain. Choose one to strengthen.|Review relationships~Write one communication or relationship improvement and one person you want to support better.|Review finances~Compare recorded money habits with your financial priorities. Decide one realistic next goal without making impulsive commitments.|Review your learning~List three useful ideas from your reading or career studies and one practical action you took because of them.|Review faith and character~Reflect on how your actions matched your personal values and faith. Renew your intention for a specific improvement.|Plan your next chapter~Write three achievable goals for the coming 90 days, including a small first step and a review date."
];
export const selfTasks=weeks.flatMap((line,w)=>{
 const [theme,...days]=line.split('|');
 return days.map((entry,i)=>{const [title,action]=entry.split('~');return {day:w*7+i+1,week:w+1,theme,title,action};});
});
selfTasks.push({day:365,week:53,theme:'Year-end reflection',title:'Write your next chapter',action:'Review your first day’s goals and your recorded reflections. Write three changes you have sustained, one lesson you will carry forward and one specific commitment for the next 90 days. Celebrate your effort.'});

// 2027 plan: 12 months x 4 weeks x 6 tasks (3 life, 3 career), plus one goal each month.
// Month line: # name|theme|goal|how. Task line: area|title|how|section to open.
const source=`
# January|Build your base|Finish 20 days of one small habit|Choose one habit, add it in Habits, and tick it 20 times this month.|habits
Mind|Write your 3 goals for 2027|Choose one for life, one for career, one for money.|goals
Faith|Plan your five prayer times around work|Set phone reminders for the two prayers you miss most.
Health|Choose a fixed sleep time|Sleep and wake at the same time for 5 days this week.
Engineering|Write what your job includes|List your 10 main duties. Mark the 3 that matter most.
Engineering|List your 10 most important machines|Write the name, place and what stops if each one fails.
English|Write a short introduction of yourself|5 sentences: name, job, experience, skills, goal. Say it aloud 5 times.
Money|Record every expense for 7 days|Include small things like snacks and top-ups.|money
Mind|Clean your phone|Delete 5 apps you do not need. Turn off notifications you do not use.
Health|Walk 15 minutes on 4 days|After work is a good time. Slow is fine.
Engineering|Write tomorrow’s 3 jobs before you leave|Do this every working day this week.
Leadership|Learn one new thing about each team member|Ask about their skill, their family or what they want to learn.
Digital|Make one clean folder for work files|Use simple folders: Manuals, Reports, Photos, Certificates.
Faith|Read 2 pages of Qur’an with meaning, 5 days|Write one line you want to remember.
Family|Call one relative you have not spoken to|10 minutes. Ask about them first.
Money|Write all your monthly bills|Write the amount and the date for each one.|money
Engineering|Start a daily work log|5 lines a day: job, problem, cause, action, what is left.
English|Learn 10 words you use at work|Write one sentence with each word.|english
Engineering|Find the manual for your 3 main machines|Save the approved copies in your work folder.
Faith|Make your Ramadan plan|Choose your Qur’an pages, charity amount and one bad habit to stop.
Health|Check your weight and blood pressure|Ask the clinic. Write the numbers and today’s date.
Mind|Review January|Write 3 things that worked and 1 thing to change.|journal
Leadership|Ask your manager one question|“What one thing should I improve this year?” Write the answer.
Engineering|Find your 3 most repeated jobs|Use your log. Write how many times each one happened.
Digital|Learn to make a simple table|Use Excel or Sheets. Make a table of 10 jobs with date and status.
# February|Discipline and worship|Read Qur’an every day in Ramadan|Ramadan is expected around 8 February. Even one page counts on a busy day.|habits
Faith|Finish any missed fasts|Do them this week, before Ramadan starts.
Family|Plan Ramadan with your family|Agree on calls, iftar and who needs help this year.
Health|Prepare your body for fasting|Drink less coffee, sleep earlier and eat lighter this week.
Engineering|Plan heavy work before Ramadan|Move hard or hot jobs to cooler hours. Tell your team early.
Leadership|Agree fair Ramadan working hours|Ask your team who needs which hours. Confirm with your manager.
English|Write 3 short work updates|Each one: what happened, what we did, what is next.
Faith|Pray Taraweeh on 5 nights|At the mosque or in your room.
Mind|No social media until after Asr|Try it for 5 days. Read or rest instead.
Money|Give a small charity each day|Even 5 rufiyaa. Choose an amount you can keep.|money
Engineering|Check your 10 machines have a last-service date|Find the date in the records. Mark the missing ones.
Digital|Put your machine list into a table|Columns: name, place, last service, next service.
Leadership|Thank one team member clearly|Say what they did and how it helped.
Faith|Learn the meaning of 3 short surahs|Choose ones you read in prayer.
Family|Ask forgiveness from one person|A short, honest message is enough.
Health|Walk 10 minutes after iftar, 4 days|Easy walking helps you feel lighter.
Engineering|Study one machine for 1 hour|Read the manual. Draw its main parts from memory.|chief
English|Read one work email aloud every day|5 days. Then write a better version of one.
Leadership|Write a clear handover note|Include what is finished, what is open, who will do it and when.
Faith|Keep one Ramadan habit for the year|Choose the one that helped you most.|habits
Money|Plan your Zakat and Eid spending|Write a limit before you buy anything.|money
Mind|Write a letter to yourself|What kind of man do you want to be in December?|journal
Engineering|Check progress on the 3 repeated jobs|Did any get less? Write why.
Engineering|List jobs waiting for parts|Write the part, date ordered and who to follow up.
Digital|Take photos before and after 3 jobs|Save them with the date and place in the name.
# March|Restart strong|Exercise 12 times this month|Walk, swim, football or gym. Add it in Habits and count it.|habits
Faith|Use the last 10 nights well|Plan extra prayer and du’a. Rest in the day if you can.
Family|Prepare Eid gifts or messages|Eid is expected around 10 March. Think of someone who is alone.
Health|Finish Ramadan with good sleep|Plan 7 hours in total, in two parts if needed.
Engineering|Plan the work for Eid days|Write who is on duty and what to do if something fails.
Engineering|Learn what planned maintenance is|Write the difference between planned and breakdown work.|chief
English|Practise 5 polite sentences for guests|Say sorry, explain, give a time, check, thank.
Family|Spend one full day with family|Or a long video call if you are on the island. Phone away.
Faith|Fast 2 days of Shawwal|You have the whole month to finish six.
Health|Exercise 3 times this week|20 minutes each time. Write it down.
Engineering|Count planned and breakdown jobs|Use last month’s jobs. Write the two numbers.
Leadership|Hold a 5-minute team talk|Say today’s plan, one safety point, and ask for problems.
Digital|Set reminders for next service dates|Use your table or phone calendar for your 10 machines.
Health|Drink water before coffee, 5 days|Keep a bottle where you work.
Mind|Read 10 pages a day for 5 days|Choose one book for March and April.|english
Money|Compare Eid spending with your limit|Write the difference. No blame, just learn.|money
Engineering|Write a checklist for one daily round|Use the approved procedure. Keep it to 10 points.
Engineering|Test your checklist for 5 days|Ask one team member to use it too. Fix unclear points.
English|Explain one machine in simple English|Speak for 1 minute. Record it and listen once.
Mind|Stop one small bad habit for 7 days|If you smoke, make one fixed time of day smoke-free.
Faith|Pray Fajr on time for 7 days|Put the alarm far from the bed.
Mind|Review your first 3 months|What improved in your body, faith, money and work?|journal
Leadership|Teach one skill to one person|Show it, let them do it, then check together.
Engineering|Reduce one repeated breakdown|Choose one cause. Suggest one fix to your supervisor.
English|Tell your supervisor your 3 best results|Say each one in one clear sentence. Practise first.
# April|Take control of money|Save a fixed amount from your salary|Move it on payday, before you spend. Write it in Money.|money
Money|Find your 3 biggest spending groups|Look at the last 3 months.|money
Money|Set one monthly spending limit|Choose the group you can reduce most.|money
Health|Exercise 3 times this week|Add 5 minutes to each session.
Engineering|Learn your site’s safety rules again|Read permit to work and lockout rules. Ask about one unclear point.
Engineering|Find 3 safety risks in your area|Take a photo and report them the correct way.
English|Write a safety report in 5 lines|Place, risk, who may be hurt, action, date.
Money|Try 2 no-spend days|Only food and real needs on those days.|money
Mind|Wait 24 hours before buying|Use this rule for anything you did not plan.
Family|Talk about money with your family|Agree on one shared goal. Stay calm and listen.
Engineering|Check safety gear for your team|Look for missing or broken items. Make one list.
Leadership|Ask the team about near misses|Do not blame. Write what we can learn.
Digital|Make a simple job tracker|Columns: job, place, person, start, finish, status.|software
Money|List everything you owe|Write amount, date and who. Plan the next payment.|money
Faith|Give charity in secret|Tell nobody. Any amount.
Health|Cook or choose 3 better meals|More vegetables and fish, less sugar and fried food.
Engineering|Check certificates and expiry dates|Yours and the ones for equipment you look after.
Leadership|Practise giving clear instructions|Say what, where, when and how to check. Ask them to repeat it.
English|Speak English for 5 minutes without stopping|Talk about your work day. Do it 3 times this week.
Money|Start an emergency fund|Open or name one account only for emergencies.|money
Mind|Finish your first book of the year|Write 3 ideas you will use.
Mind|Finish Basic level: check yourself|What can you do now that was hard in January?|journal
Engineering|Close 5 old open jobs|Choose the oldest ones. Finish, plan or cancel them properly.
Engineering|Make a one-page monthly report|Jobs done, open jobs, main problem, next month plan.
Leadership|Agree on 3 team rules|Ask the team for ideas. Write the rules where all can see them.
# May|Better family, better character|Have 4 phone-free evenings with family|One each week. If you are away, make a real video call.
Family|Tell 3 people why you value them|Be exact: “I am thankful because you…”
Faith|Make a plan for the best 10 days|They are expected around 7 to 16 May. Add dhikr and charity.|zikr
Mind|Notice your anger for 7 days|Write when it starts. Wait 10 seconds before you answer.
Engineering|Learn how your site makes power|Draw the flow from fuel to the guest room.|chief
Engineering|Write daily fuel or power use for 7 days|Use only numbers you are allowed to see.
English|Learn 10 words about energy|Load, demand, output, loss and so on. Use each in a sentence.|english
Mind|Say no politely once|Choose a request you cannot do well. Offer another time.
Family|Visit or call your elders|Ask for one story from their life.
Health|Exercise 4 times this week|Make one session with a friend.
Engineering|Find 3 places where energy is wasted|Lights, AC with open doors, leaks, machines left on.
Digital|Make a chart from 7 days of numbers|Look for one day that is different. Ask why.
Leadership|Listen without speaking first|In 3 talks, let the other person finish. Repeat what you heard.
Faith|Fast on the Day of Arafah|Expected around 15 May. Check the official date.
Family|Fix one broken promise|Do it this week or say sorry and give a new date.
Money|Check your savings after 5 months|Change the amount if it is too hard or too easy.|money
Engineering|Work out what one waste costs|Use hours, kW and price per unit. Ask for help if needed.
Leadership|Share one energy-saving idea|Tell your manager the problem, action, cost and saving.
English|Present your idea aloud in 2 minutes|Record it. Remove extra words. Do it again.
Faith|Learn one hadith about good character|Practise it every day for one week.
Health|Take one real rest day|No work talk, no long scrolling. Sleep, sea, family.
Mind|Ask 2 people how you can improve|Just say thank you. Do not defend yourself.
Engineering|Study how your site makes fresh water|Learn the main steps of the RO plant.|chief
Engineering|Compare water use on 2 days|Write one reason for the difference.
Leadership|Solve one team problem calmly|Hear both sides. Agree on one action and a date.
# June|Strong body, clear mind|Exercise 16 times this month|About 4 times a week. Mix walking and strength.|habits
Health|Choose a simple strength plan|Push-ups, squats and planks, 3 days this week. Stop if it hurts.
Mind|Write your top 3 jobs every morning|Do the hardest one first. 5 days.
Faith|Say morning and evening adhkar, 5 days|Use the Zikr page to count.|zikr
Engineering|List critical spare parts|Choose parts that would stop a service if they are missing.
Engineering|Check stock for 10 critical parts|Compare the real number with the record.
English|Write one email asking for a price|Part name, number, quantity, date needed, thank you.
Health|Book a health check|Ask what tests are right for your age. Go or fix the date.
Mind|Do 25 minutes of deep work, 4 days|One job, phone in another room.
Family|Do something active together|Swim, walk, or play for one hour.
Engineering|Set a minimum number for 5 parts|Think about how long delivery takes.
Leadership|Follow up 3 late orders|Ask for a clear date. Write each answer.
Digital|Add colours for low stock in your table|Use conditional formatting: red when it is below minimum.
Health|Cut sugary drinks for 7 days|Drink water, plain tea or coconut water.
Mind|Read 15 pages a day, 5 days|Choose a book about habits, leadership or faith.
Money|Compare prices for one regular cost|Phone, internet, food or transport. Change if it is better.|money
Engineering|Study one failure deeply|Ask “why?” 5 times. Write facts, not guesses.
Leadership|Share what you learned from the failure|Tell the team in 5 minutes. Agree on one change.
English|Describe a problem and solution in English|10 sentences: what, when, why, action, result.
Faith|Pray in congregation 5 times this week|Take one friend with you.
Health|Test your progress|Time a 1 km walk or count push-ups. Write the result.
Mind|Half-year review|Look at your 3 goals. Keep, change or stop each one.|goals
Engineering|Write a half-year work summary|5 best results, with numbers when you can.
Engineering|Check your 3 repeated jobs again|Compare with January. Write the change.
Leadership|Ask your manager for feedback|Show your summary. Ask what a Chief Engineer needs next.
# July|Learn faster, speak better|Give one short talk in English|5 minutes to your team or a friend. Prepare and practise first.
Mind|Choose one skill for the next 3 months|Write why, how, and 3 days each week to study.|goals
Family|Teach someone at home one skill|Phone safety, cooking, fixing or English.
Health|Exercise 4 times this week|Go a little harder than June.
Engineering|Study cooling and AC basics|Learn the 4 main parts and what each one does.|chief
English|Speak only English for 15 minutes a day|5 days. With a colleague or by yourself.
Digital|Learn to write a good AI question|Give the role, facts, task and format. Leave out private data.|ai
Mind|Study your skill 3 times|30 minutes each. Close the book and write what you remember.
Faith|Learn 5 of Allah’s names with meaning|Use them in your du’a.
Money|Pay or save extra this month|Use money from one thing you did not buy.|money
Engineering|List the top 5 guest complaints|Only about engineering. Write the usual cause of each.
English|Write a perfect reply to a complaint|Kind, short and with a clear time. Read it aloud.
Leadership|Check 5 finished jobs with the guest’s eyes|Clean, quiet, working, safe, tidy.
Mind|Have one day without social media|Plan what you will do with the time.
Family|Ask your family about their goals|Help one person with the first step.
Health|Sleep 7 hours on 5 nights|No phone for 30 minutes before bed.
English|Write your 5-minute talk|One idea, 3 points, one example, one ending.
Digital|Make 5 simple slides|One picture and few words on each slide.
Leadership|Run a short, good meeting|15 minutes. Write 3 actions, names and dates.
Faith|Review your prayer month|Which prayer is weak? Make one small change.|habits
Mind|Finish your second book|Tell a friend the best idea in 2 minutes.
Health|Measure weight and blood pressure again|Compare with January.
English|Practise your talk 5 times|Record the last one. Improve only one thing.
Leadership|Give your talk|Ask 2 people what was clear and what was not.
Engineering|Write a guide for one common job|Photos and 8 to 10 steps. Have your supervisor check it.
# August|Grow your money and value|Save one month of your basic expenses|Add what you have saved since April. Write how much is left.|money
Money|Calculate your basic monthly cost|Food, home, family, bills and transport only.|money
Money|Check where your money sits|Write each account, amount and purpose.|money
Faith|Check that your income and spending are halal|Ask a trusted scholar about anything unclear.
Engineering|Learn the parts of an engineering budget|Staff, energy, parts, contracts, services.|chief
Engineering|Sort 20 costs into groups|Use sample numbers or data you are allowed to use.
English|Learn 10 money words for work|Budget, actual, forecast, quotation, invoice and so on.|english
Money|Cancel one cost you do not use|A subscription, plan or service.|money
Family|Set one family money goal|Write amount, date and each person’s part.|money
Health|Exercise 4 times this week|Try one new activity.
Engineering|Compare budget with actual cost|Find the biggest difference. Write the reason.
Digital|Learn SUM, IF and SUMIF in Excel|Use them in your cost table.
Leadership|Ask Finance or Purchasing one question|Learn how they approve a request.
Money|Learn about one safe way to grow savings|Read the risks and rules first. Do not put money in yet.
Mind|Write 3 ways to earn more|Better job, new skill, small service. Choose one to study.
Faith|Give away something good you own|Clothes, tools or a book in good condition.
Engineering|Compare 3 quotations|Look at price, quality, delivery, warranty and service.
Leadership|Make a fair recommendation|Say which one you choose and give 3 reasons.
English|Write a one-page cost request|Problem, cost, benefit, risk if we wait.
Money|Plan your last 4 months of 2027|Income, bills, savings and big costs.|money
Health|Plan meals for one week|Choose simple, cheap and healthy food.
Mind|Finish Intermediate: check yourself|Write 5 real results since May.|journal
Engineering|Find one saving worth sharing|Show the cost before and after.
Leadership|Present the saving to your manager|2 minutes, one page, clear numbers.
English|Update your CV with this year’s results|Start each line with an action: reduced, repaired, trained.
# September|Lead yourself, lead others|Help one team member learn a new skill|Agree on the skill, teach it, and check they can do it alone.
Mind|Write your 3 personal rules|For example: be on time, tell the truth, finish what I start.
Faith|Improve the quality of one prayer each day|Arrive early, slow down, understand the words.
Health|Exercise 4 times this week|You choose. Keep it regular.
Leadership|Make a skill chart for your team|Names, skills and level: learning, can do, can teach.
Leadership|Talk one-to-one with 2 team members|Ask: what is hard, what helps, what do you want to learn?
Engineering|Study the wastewater system|Learn the stages and who takes samples.|chief
Family|Lead one good habit at home|Prayer together, reading, walking or eating together.
Mind|Do your hardest job before 10 am, 5 days|Decide it the night before.
Money|Teach someone to track money|Show them how you do it.
Leadership|Give one job fully to someone else|Agree on the result and date. Do not take it back.
Leadership|Give feedback the right way|What you saw, what it caused, what to do next. In private.
English|Learn 10 sentences for leading a team|“Could you…”, “Well done for…”, “Let’s check…”
Mind|Forgive one old hurt|Write it, make du’a, and let it go.
Family|Help one person in your community|Give your time or skill for one hour.
Health|Check your energy each evening|Give it 1 to 5 for 7 days. Find what makes it low.
Leadership|Plan a fair duty schedule|Balance skills, rest days and busy times.
Engineering|Run an emergency discussion|Ask: “Power fails at 8 pm. Who does what?” Talk only, no switching.
Digital|Make a team training record|Name, topic, date, result, next step.
Faith|Memorise a short new surah|Read it in prayer this week.
Mind|Read about one great leader|Write 3 actions you can copy.
Family|Plan a trip or special day|Choose the date and save for it.
Leadership|Check progress with your learner|Watch them do the job. Praise first, then correct.
Leadership|Ask your team to rate you|One thing to keep, one thing to change. No names needed.
English|Write a recommendation for a good worker|5 sentences with real examples.
# October|Finish big things|Complete one project from start to finish|Small is fine, at home or work. Write the plan and the result.
Mind|Choose your one big project|Write the result, date, cost and first step.|goals
Family|Finish one repair or job at home|The one everyone is waiting for.
Health|Exercise 4 times this week|Try a longer session of 45 minutes.
Engineering|Find one thing worth upgrading|Think about failures, cost, guests and safety.
Engineering|Collect facts for the upgrade|Age, repair cost, stop time, energy use.
English|Read one technical article|Write a 5-sentence summary.|english
Mind|Break your project into 10 steps|Put a date on each step.
Faith|Pray Istikharah for a big decision|Then ask someone wise and choose.
Money|Check your savings goal for the year|Work out what you need each month until December.|money
Engineering|Compare 3 options for the upgrade|Repair, replace, or do nothing. Write cost and risk.
Digital|Make a simple project timeline|A table of steps, dates, people and status.
Leadership|Ask 2 people to challenge your idea|Write their best question and your answer.
Mind|Finish 5 project steps|Work 30 minutes a day.
Family|Take photos and share good memories|Make one small album.
Health|Have a week without fried food|Choose grilled, boiled or fresh food.
Engineering|Write a one-page upgrade proposal|Problem, options, cost, saving, risk, best choice.
Engineering|Calculate the payback time|Cost divided by yearly saving. Check the numbers twice.
Leadership|Practise answering hard questions|Ask a friend to be the General Manager.
Mind|Finish your project|Do the last steps. Do not start a new one.
Faith|Thank Allah and share the benefit|Use your result to help one person.
Mind|Write what the project taught you|Time, cost, mistakes and what you will repeat.|journal
Engineering|Give your proposal to your manager|Ask for feedback, even if there is no budget now.
Engineering|Learn how a job is handed over|Test, list small faults, manuals, training, sign.|chief
English|Tell your project story in 3 minutes|Problem, action, result. You can use it in an interview.
# November|Work smart with technology|Make one tool that saves time every week|A tracker, form, checklist or report you really use.|software
Mind|Find 5 things that waste your time|Remove one, shorten one, give one away.
Health|Exercise 4 times this week|Do it before the busy season gets hard.
Faith|Keep a gratitude list for 7 days|3 things each night.|journal
Digital|Choose one weekly job to make faster|Write each step and how many minutes it takes.
Digital|Make the first simple version|A form, table or template. Use sample data first.|software
Digital|Use AI to improve one report|Remove names and private data. Check every fact yourself.|ai
Family|Set a phone-free hour at home|Every day for 5 days.
Money|Plan for year-end costs|Trips, gifts, school and renewals. Set limits now.|money
Mind|Learn one new thing about AI at work|Try it with a small, safe example.|ai
Digital|Use your tool for one week|Write what is slow or unclear.
Engineering|Choose 5 numbers to follow each month|For example open jobs, breakdowns, energy, water, complaints.
Leadership|Ask the team to try your tool|Watch them use it. Do not explain too fast.
Health|Protect your sleep in a busy week|Choose a latest bedtime and keep it 5 nights.
Family|Do a kind act for a neighbour or colleague|Do not wait for thanks.
Faith|Read about the Prophet’s work and honesty|Practise one example at work.
Digital|Improve your tool|Fix the biggest problem. Save a backup.
Engineering|Make a one-page dashboard|Show your 5 numbers and one sentence for each.
Engineering|Check readiness for high season|Standby machines, key parts, contacts and duty list.
Mind|Finish your last book of the year|Write one page: what changed in you?
Money|Check spending against your limits|Compare with January. Write the difference.|money
Health|Repeat your June test|1 km walk or push-ups. Compare the result.
Digital|Measure the time you save|Minutes before, minutes now, times 4 weeks.
Leadership|Show your tool to your manager|Say the problem, the time saved and the next idea.
English|Write a LinkedIn or CV summary|4 sentences about who you are and the results you bring.
# December|Become the 2028 you|Write your 2028 plan and next job step|3 goals, 12 small steps, and the date you will apply or ask.|goals
Mind|Read your January goals|Mark each one: done, better, or not yet.|goals
Faith|Look back at your faith this year|Choose one habit to keep for life.
Family|Ask your family what changed in you|Listen and write their words.
Engineering|Check yourself against a Chief Engineer role|Give 1 to 5 for technical, safety, money, team, guests.|chief
Leadership|Choose your 2 weakest areas|Write one course, person or task that can help each.
English|Finish your CV|Two pages. Results with numbers. Ask someone to check it.
Money|Compare your money: January and now|Savings, debts and monthly spending.|money
Health|Do a full health review|Weight, blood pressure, sleep and exercise. Set one 2028 goal.
Mind|List your 10 best moments of 2027|Save photos with them.
Engineering|Collect proof of your best work|Reports, photos and certificates you are allowed to share.
English|Prepare 6 interview stories|Safety, breakdown, team, cost, guest, mistake.
Leadership|Thank 5 people who helped your career|Tell each person what they did for you.
Family|Give your family one special day|No work. You plan everything.
Faith|Give a year-end charity|To thank Allah for this year.
Money|Set your 2028 money plan|Savings amount, limits and one big goal.|money
English|Do 2 practice interviews|Ask a friend to use hard questions. Record one.
Leadership|Talk with your manager about 2028|Share your results. Ask for the next step.
Engineering|Write a 90-day plan for a new Chief Engineer|First listen and check, then fix, then improve.|chief
Mind|Choose your 3 goals for 2028|Make them harder than 2027, but possible.|goals
Health|Rest and enjoy|You worked for a full year. Take 2 real rest days.
Mind|Read your Ramadan letter|Did you become that man? Write a reply.|journal
Leadership|Write your leadership promise|One page: how you will treat people when you are Chief.
Engineering|Hand over a tidy desk and job list|Start January with zero lost jobs.
Digital|Save a backup of all your work|CV, certificates, reports, photos and your tool.
`;
export const PLAN_YEAR=2027;
export const planLevels=['Basic','Intermediate','Advanced'];
const careerAreas=['Engineering','Leadership','English','Digital'];
export const planMonths=source.trim().split(/^# /m).filter(Boolean).map((block,m)=>{
  const [head,...lines]=block.trim().split('\n');
  const [name,theme,title,how,open='']=head.split('|');
  const tasks=lines.map((line,i)=>{
    const [area,title,how,open='']=line.split('|');
    return {id:`${m+1}-${Math.floor(i/6)+1}-${i%6+1}`,area,title,how,open,career:careerAreas.includes(area)};
  });
  return {number:m+1,name,theme,level:planLevels[Math.floor(m/4)],goal:{id:`${m+1}-goal`,area:'Goal',title,how,open},
    weeks:[0,1,2,3].map(w=>tasks.slice(w*6,w*6+6))};
});
export const monthTasks=month=>[...month.weeks.flat(),month.goal];
export const PLAN_TOTAL=planMonths.reduce((sum,month)=>sum+monthTasks(month).length,0);
// Weeks start on day 1, 8, 15 and 22. The last week runs to the end of the month.
export function planPosition(today){
  const [year,month,day]=today.split('-').map(Number);
  if(year<PLAN_YEAR)return {month:1,week:1,before:true};
  if(year>PLAN_YEAR)return {month:12,week:4,after:true};
  return {month,week:Math.min(4,Math.ceil(day/7))};
}
export function planWeekDates(month,week){
  const last=new Date(Date.UTC(PLAN_YEAR,month,0)).getUTCDate();
  return [week*7-6,week===4?last:week*7];
}
export function setPlanTask(done,id,today,complete){
  if(!planMonths.some(month=>monthTasks(month).some(task=>task.id===id)))throw Error('This task is not in the plan.');
  const next={...done};
  if(complete)next[id]??=today;else delete next[id];
  return next;
}
