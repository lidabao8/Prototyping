// Short radio lines from the room, and one hint for each mission.
// A line has a time, or the text of the news that starts it. It does not stop the clock.
(function (root) {
  const LL = root.LL;
  LL.TALK = {
    first: [[25, 'Marit', 'Your order is there about now. We see it move in another 21 minutes. Everybody looks at the screen too early on the first day.'], ['Kestrel 1 at Hektor', 'Dov', 'Hektor confirms. Well, Hektor confirmed. Twenty minutes ago.']],
    where: [[40, 'Dov', 'I have the tug in the telescope. Nice picture. It is not there any more, of course.'], ['Net the runaway tug', 'Marit', 'Caught. The insurance people will ask how you knew where it would be. Tell them: arithmetic.']],
    breath: [[70, 'Marit', 'The dish is down, and the repair team has it in pieces. We can hear, but we can\'t talk.'], [905, 'Dov', 'Patroclus says that the vent is closed. I hope Kestrel 3 has a good watch.']],
    flash: [[60, 'Dov', 'The active region turns toward us. If it goes, it goes today.'], ['Solar flash seen', 'Marit', 'There it is. Whatever we did before now is what counts.']],
    far: [['Signal from Kestrel 7', 'Dov', 'Kestrel 7 is alive. It says hello, two hours ago.'], ['Catch the ice core', 'Marit', 'That core is older than the Earth. Please do not brake hard.']],
    step: [[15, 'Dov', 'Think of a choir in a very long church. If you want them to sound together, the people at the back must sing first.'], ['Three marks reach the Combiner together', 'Dov', 'We have the picture. Wait. What is that?']],
    ears: [[90, 'Dov', 'One pulse each hour, and always the same length. Nature is not that polite.'], [420, 'Marit', 'I called every ship and station that we have. It is none of them.']],
    runner: [[30, 'Dov', 'It has no lights and no radio now. It only watches us. I do not like that word, "watches".'], ['Catch the Runner', 'Marit', 'We have it. Gently, please. It may be somebody\'s letter.']],
    head: [[30, 'Marit', 'Ines saw it pass. She says that it is painted. I read that line to the whole room.'], [700, 'Dov', 'It should have turned by now if it wants to. We would not know yet.'], ['took close pictures (1', 'Dov', 'First picture. Oh. Oh, that is big.']],
    slow: [['Kestrel 14 on the Visitor', 'Dov', 'It holds on. Its clock already runs behind ours. I set a second watch on my wall.'], [1335, 'Marit', '22:00 has passed. Either it spoke or it did not. We find out in five and a half hours.']],
    stones: [[100, 'Marit', 'I do not like this order. I gave it anyway. If somebody has a better idea, speak now.'], [500, 'Dov', 'It says "help" again and again. I had it as "coming". One small sign was wrong, and I had it wrong for two weeks.']],
    reply: [[20, 'Marit', 'Everyone at Jupiter is in the shelters. The shelters will not be enough.'], [420, 'Dov', 'If this works, it is the first thing that we ever say to anybody. "Three". It is a good word.'], ['The station heard the call', 'Dov', 'It called. The probes heard it too, or they will soon. I can\'t look.']]
  };
  LL.HINTS = {
    first: 'Click Kestrel 1, click Hektor, click Jupiter depot, and press Send message. Then press F to skip from news to news.',
    where: 'Look below the Sun, near the clock mark 05:00 on the track. The probe gets there before the tug.',
    breath: 'Hektor, Jupiter depot, Wait until 12:00, Patroclus. The flight from Jupiter takes more than 4 hours, so the probe arrives after 15:00.',
    flash: 'Send all three reflexes before you start the clock. Four hours of shield is safe everywhere on this map. A little less saves time near the Sun.',
    far: 'Put Heron 1 above the Sun, about 25 light-minutes from it. At top speed 0.45 c it arrives after about 8 hours. It gets out of the dark band long before that, so you can send the order for Kestrel 7 after about 4 hours.',
    step: 'Choose 06:40 for all three. The mark from the nearest mirror must leave last.',
    ears: 'After about 2.5 hours you have the curves of one pulse from all three ears. The source is up and to the right of Titan.',
    runner: 'Give each Kestrel two steps. First Pass, with top speed 0.1 c, to a point about 4 light-minutes in front of the Runner. Then Catch, with top speed 0.45 c.',
    head: 'Send the Kestrels to the near part of the track at once, at 0.6 c. When the track moves, at about 15:00, send them to the new track again. Places to the left of Triton give you the most time.',
    slow: 'One message is enough: Catch, Wait (ship clock), Mark. Start with a wait of 5 hours, and change it until "Mark is sent" shows 22:00.',
    stones: 'When the news comes, select each Kestrel and send Stop. The order takes up to two hours to arrive, so do not read the messages twice.',
    reply: 'No flight is necessary. Give each Kestrel a Wait and a Mark, and set all three so that the mark reaches the Visitor at 09:20. For the call: give the farthest Kestrel a wait of 1 minute, and make the other two waits longer until all three marks arrive at the same time.',
    pods: 'Pod A is faster and moves away. Take it first. Four steps fit in one message: Catch, Go, Catch, Go.',
    thunder: 'The mark must reach Alpha 30 minutes before Beta. So the place must be 30 light-minutes nearer to Alpha than to Beta. Try the left side, a little below Alpha.',
    storm: 'Pass a point above the Sun at 0.1 c, and then shield for a bit more than 3 hours. The probe drifts through the storm. Then go to Hektor.',
    deaf: 'Kestrel 6 moves up and to the left. Send Heron 1 to where Kestrel 6 will be at about 08:00, and send the order for Kestrel 6 so that it gets there at that time.',
    twins: 'Fly at 0.6 c. A turn at about 130 light-minutes from Ceres gives enough time difference. Go there, and come back, in one message.',
    picture: 'Do not aim at the picture. Choose a place on the track near Ceres, and check that the splinter gets there after your Kestrel.',
    herd: 'The Runner flies directly away from the flame. Bring a Kestrel from the left, through the Runner, toward the dock.',
    oneear: 'Listen once, then move the Kestrel about 20 light-minutes and listen again. The source is on both curves.',
    watch: 'Set a reflex on each probe first. Then give each job to the nearest free probe.'
  };
})(typeof window !== 'undefined' ? window : globalThis);
