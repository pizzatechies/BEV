// The questions on the FAQs page. The assistant answers from the same list, so edit them once, here.
// `words` and `phrases` are what visitors might type. `chatOnly` answers are not shown on the page.
// `over` answers win even when the question also names a drink and a pack. `light` ones give way to any other.
// A `first` answer wins whenever one of its words is used.
(function (root) {
  const Site = (root.Site = root.Site || {});
  const ENQUIRY = ['Send an enquiry', 'enquiry.html'];
  const FINDER = ['Open the format finder', 'index.html'];

  Site.faq = [
    // --- Choosing a pack
    {
      id: 'choose', light: true, group: 'Choosing a pack', q: 'Which pack suits my drink?',
      a: 'It depends on what the drink does to the pack. Fizz pushes outwards, acid and alcohol attack liners, and oxygen and light spoil flavour. Pick your drink in the format finder to see all five formats rated, with the reason for each.',
      link: FINDER, words: 'choose select recommend suit suitable best right format', phrases: ['which pack', 'what pack', 'which packaging', 'what packaging', 'best packaging', 'right packaging'],
    },
    {
      id: 'other', group: 'Choosing a pack', q: 'What if my drink isn’t in the format finder?',
      a: 'The finder covers seven kinds of drink. For anything else, such as still water, bottled tea or a powder mix, send us the recipe type, volume and where you want to sell it.',
      link: ENQUIRY, words: 'water tea powder syrup honey soup vinegar missing', phrases: ['still water', 'mineral water', 'drinking water', 'other drinks', 'not listed', 'not in the finder', 'isnt in the', 'iced tea'],
    },
    {
      id: 'shelf', group: 'Choosing a pack', q: 'What decides how long my drink will last?',
      a: 'Three things: the recipe, how it is made safe at filling, and how much oxygen and light the pack lets through. The same drink can last for different times in different packs, so we check shelf life before you commit to one.',
      link: ['See how we work', 'how-we-work.html'], words: 'expiry expire spoil fresh stale preserve lifespan', phrases: ['shelf life', 'how long will it last', 'how long does it last', 'will last', 'go off', 'best before'],
    },
    {
      id: 'green', group: 'Choosing a pack', q: 'Which pack is the most sustainable?',
      a: 'There is no single answer. It depends on the pack’s weight, how far it travels, its recycled content, and whether it is actually collected and recycled where you sell. We compare those for your markets.',
      link: ['Sustainability and compliance', 'services.html#sustainability'], over: true, unless: ['green glass', 'brown glass', 'brown or green', 'green or brown'],
      words: 'sustainable sustainability recycle recyclable recycled recycling green environment environmental eco carbon footprint biodegradable compostable reuse refill waste pollution planet climate', phrases: ['eco friendly', 'environmentally friendly'],
    },
    {
      id: 'labels', group: 'Choosing a pack', q: 'Do you check labelling and packaging rules?',
      a: 'Yes. For each market you sell in we check what the label has to say, whether the pack counts as recyclable, and which packaging fees apply.',
      link: ['Sustainability and compliance', 'services.html#sustainability'], over: true,
      words: 'label labelling labeling law legal regulation regulatory rule compliance compliant approval standard certificate certification nutrition barcode deposit ban banned export', phrases: ['food safe', 'food grade'],
    },

    // --- Working with us
    {
      id: 'services', group: 'Working with us', q: 'What does Beverages Africa do?',
      a: 'We are a beverage packaging consultancy. We help drinks brands choose a pack, cut its cost and material, find companies to make and fill it, run line trials, and check recyclability and compliance.',
      link: ['See our services', 'services.html'], words: 'service offer consultancy consultant company business', phrases: ['what do you do', 'what does beverages africa do', 'who are you', 'about you', 'what can you do', 'how can you help', 'your services'],
    },
    {
      id: 'sell', group: 'Working with us', q: 'Do you make or sell packaging?',
      a: 'We are a consultancy, so our part is advice, testing and comparing suppliers. We find pack makers and fillers for your format and volume, and put their quotes side by side.',
      link: ['Suppliers and co-packers', 'services.html#suppliers'], over: true, words: '', phrases: ['do you sell', 'do you make', 'do you manufacture', 'do you produce', 'do you supply', 'do you print', 'do you stock', 'do you deliver', 'make or sell', 'buy from you', 'order from you'],
    },
    {
      id: 'stages', group: 'Working with us', q: 'How does a project run?',
      a: 'In five stages: a brief, a shortlist, quotes and samples, testing and a line trial, then the first production run. You receive something in writing or in your hands at the end of each one.',
      link: ['See how we work', 'how-we-work.html'], words: 'process stage step phase project method approach', phrases: ['how do you work', 'how does it work', 'how we work', 'what happens next', 'what will i receive', 'what do i get'],
    },
    {
      id: 'commit', group: 'Working with us', q: 'Do I have to take the whole project?',
      a: 'No. You can take one service on its own, and in a full project you decide whether to go on at the end of each stage.',
      link: ['See our services', 'services.html'], words: 'commit commitment obligation contract cancel stop pause', phrases: ['whole project', 'one service', 'just one', 'only need', 'only want', 'on its own', 'part of it'],
    },
    {
      id: 'start', group: 'Working with us', q: 'What do you need from me to start?',
      a: 'What kind of drink it is, the volume you expect in a year, where you will sell it, and what your filling line can do if you have one. A target cost and a launch date help too. Send what you know, and leave gaps where you don’t.',
      link: ENQUIRY, words: 'start begin started prepare information brief ready', phrases: ['get started', 'do you need from me', 'what do you need', 'need to know', 'what should i send', 'first step'],
    },
    {
      id: 'copacker', group: 'Working with us', q: 'I don’t have a filling line. Can you still help?',
      a: 'Yes. We look for co-packers that handle your format and volume, and put their quotes side by side on the same terms.',
      link: ['Suppliers and co-packers', 'services.html#suppliers'], over: true,
      words: 'copacker copackers copacking copack bottler manufacturer supplier supply source sourcing maker filler equipment', phrases: ['co packer', 'co packers', 'co packing', 'contract packer', 'contract filling', 'filling line', 'filling machine', 'no machine', 'my own line', 'a factory', 'bottling company', 'bottling plant', 'who can make', 'who can fill', 'where can i buy', 'where can i get', 'pack makers'],
    },
    {
      id: 'trial', group: 'Working with us', q: 'What happens in a line trial?',
      a: 'The pack runs on the line that will fill it, at working speed. We plan the trial, attend it, and agree with you what has to be fixed before you commit to volume.',
      link: ['Line trials', 'services.html#trials'], over: true, words: 'trial test testing sample prototype', phrases: ['line trial', 'trial run', 'test run'],
    },
    {
      id: 'new', group: 'Working with us', q: 'Can you help with a brand new drink?',
      a: 'Yes, launching a new drink is one of the projects we take on. Tell us the volume you expect early, because pack makers set minimum orders and that narrows the choice.',
      link: ENQUIRY, words: 'startup launch launching entrepreneur idea homemade', phrases: ['new drink', 'new brand', 'new product', 'small business', 'small company', 'small brand', 'small brands', 'start up', 'just starting', 'launch a', 'starting a'],
    },

    // --- Cost and time
    {
      id: 'cost', group: 'Cost and time', q: 'How much does it cost?',
      a: 'It depends on which services and stages you need, so we don’t list prices here. Send us your drink, yearly volume and markets, and ask for a quote.',
      link: ENQUIRY, over: true, unless: ['sugar', 'caffeine', 'alcohol', 'calories'], words: 'discount cost price pricing fee charge rate quote quotation budget afford payment pay expensive', phrases: ['how much', 'your rates', 'your prices', 'for free', 'is it free', 'services free', 'your services free', 'free of charge'],
    },
    {
      id: 'cheapest', group: 'Cost and time', q: 'Which pack is the cheapest?',
      a: 'It changes with volume, distance and how the drink is filled. Compare the cost of a filled, delivered pack and not of the empty one: a heavy bottle can be cheap to buy and expensive to ship.',
      link: FINDER, over: true, words: 'cheapest cheap', phrases: ['lowest cost', 'least expensive', 'most affordable', 'cost effective'],
    },
    {
      id: 'saving', group: 'Cost and time', q: 'Can you cut the cost of a pack I already use?',
      a: 'Often there is something to take out. We look at weight, parts and materials, and only suggest changes that don’t weaken the pack or shorten shelf life.',
      link: ['Material and cost reduction', 'services.html#material'], over: true,
      words: 'cheaper save saving savings reduce reduction lighter lightweight thinner', phrases: ['cut cost', 'cut costs', 'cut the cost', 'lower the cost', 'reduce cost', 'reduce the cost', 'less material', 'existing pack', 'current pack', 'current packaging'],
    },
    {
      id: 'minimum', group: 'Cost and time', q: 'What is the smallest order I can place?',
      a: 'Pack makers and fillers set their own minimums, and they vary widely. Printed cans and custom bottles usually need the longest runs. Stock packs with a label or sleeve can start smaller.',
      link: ['Suppliers and co-packers', 'services.html#suppliers'], over: true, words: 'minimum moq smallest', phrases: ['minimum order', 'small order', 'small orders', 'small batch', 'small quantity', 'small run', 'low volume', 'how many do i', 'order size'],
    },
    {
      id: 'time', group: 'Cost and time', q: 'How long does a project take?',
      a: 'It depends on the pack. Shelf life tests have to run their course, and pack makers have their own lead times for print and tooling. Tell us your launch date and we will say what is realistic.',
      link: ENQUIRY, over: true, unless: ['last', 'keep', 'stay', 'good'], words: 'timeline turnaround duration deadline schedule quickly fast soon', phrases: ['how long', 'how many weeks', 'how many months', 'how soon', 'how fast', 'lead time', 'take long', 'how quickly'],
    },

    // --- Only in the chat
    {
      id: 'contact', chatOnly: true, q: 'How do I contact you?',
      a: 'Email info@beveragesafricaltd.com, or use the enquiry form and we will reply by email.',
      link: ENQUIRY, words: 'contact email phone telephone call number whatsapp reach human person somebody someone meeting appointment complaint complain reply', phrases: ['talk to', 'speak to', 'get in touch', 'what happens after', 'after i send', 'send an enquiry'],
    },
    {
      id: 'where', chatOnly: true, q: 'Where are you based?',
      a: 'Our address isn’t on this site yet. Email info@beveragesafricaltd.com to ask, and mention which countries you want to sell in.',
      link: ENQUIRY, words: 'address location located based office country countries city region kenya nairobi uganda tanzania zambia nigeria ghana ethiopia rwanda africa', phrases: ['where are you', 'which countries', 'do you work in', 'do you operate'],
    },
    {
      id: 'wine-sparkling', chatOnly: true, over: true, first: true, q: 'What about sparkling wine?',
      a: 'The finder rates still wine only. Sparkling wine is under more pressure than most soft drinks, so it needs heavy glass made for it, or a can approved for that pressure. Tell us about yours and we will look into it.',
      link: ENQUIRY, words: 'prosecco champagne cava', phrases: ['sparkling wine', 'fizzy wine'],
    },
    {
      id: 'clients', chatOnly: true, over: true, q: 'Who have you worked with?',
      a: 'This site doesn’t list clients. Ask the team for examples of work like yours.',
      link: ENQUIRY, words: 'client customer reference portfolio testimonial', phrases: ['who do you work with', 'worked with', 'work with coca', 'case study', 'case studies', 'your work', 'your experience'],
    },
    {
      id: 'aseptic', chatOnly: true, q: 'What does aseptic mean?',
      a: 'The drink and the pack are sterilised separately, then filled and sealed in a sterile space. The drink keeps for months at room temperature without being cooked inside the pack.',
      link: FINDER, words: 'aseptic', phrases: [],
    },
    {
      id: 'liner', chatOnly: true, q: 'What is a can liner?',
      a: 'A thin coating inside the can that keeps the drink and the metal apart. Acid, salt, sulphites and alcohol can all attack it, so it is tested with your recipe.',
      link: FINDER, words: '', phrases: ['what is a liner', 'what is a can liner', 'what is the liner', 'can liner', 'can lining'],
    },
    {
      id: 'pet-plastic', chatOnly: true, q: 'What is PET?',
      a: 'PET is the light, clear plastic used for most soft drink and water bottles. It reseals and doesn’t shatter, but gas passes slowly through its wall.',
      link: FINDER, words: '', phrases: ['what is pet', 'what does pet', 'what is a pet'],
    },
    {
      id: 'hotfill', chatOnly: true, q: 'What is hot filling?',
      a: 'The drink goes in hot, and its heat makes the inside of the pack safe. Then the pack is sealed and cooled. Cooling pulls inwards on the pack, and the heat softens ordinary PET, so the pack has to be made for it.',
      link: FINDER, over: true, words: '', phrases: ['hot fill', 'hot filling', 'hot filled', 'fill it hot', 'filled hot'],
    },
    {
      id: 'pasteurise', chatOnly: true, q: 'What does pasteurising do?',
      a: 'It heats the drink enough to stop it spoiling. That happens either just before filling or in the sealed pack. The second way needs a pack that stands the heat and pressure, so it rules some packs out. Whether your drink needs it depends on the recipe, and a food safety specialist should confirm it.',
      link: FINDER, words: 'pasteurise pasteurize pasteurised pasteurized pasteurising pasteurizing pasteurisation pasteurization pasteuriser', phrases: [],
    },
    {
      id: 'closures', chatOnly: true, q: 'Which cap or closure should I use?',
      a: 'It depends on the pressure in the pack, how much oxygen you can let in, and whether people will close it again. Crown caps hold fizz well but don’t reseal. Screw caps do. Still wine is sold under both cork and screw cap. The closure is tested together with the pack.',
      link: ENQUIRY, words: 'closure closures cork corks lid lids cap caps', phrases: ['screw cap', 'crown cap', 'crown cork'],
    },
    {
      id: 'glass-colour', chatOnly: true, over: true, q: 'Does the colour of the glass matter?',
      a: 'Yes, for drinks that light can spoil, such as beer. Brown glass keeps out most of the light that does the harm, green glass much less, and clear glass almost none. A box around the bottle also helps.',
      link: FINDER, words: '', phrases: ['brown glass', 'green glass', 'clear glass', 'amber glass', 'brown or green', 'green or brown', 'colour glass', 'color glass', 'colour of the glass', 'color of the glass', 'coloured glass'],
    },
    {
      id: 'returnable', chatOnly: true, over: true, q: 'Should I use returnable bottles?',
      a: 'They can cut cost and waste when the bottles come back often and don’t travel far. You need a way to collect, wash and inspect them, and a stronger bottle that lasts many trips.',
      link: ENQUIRY, words: 'returnable refillable', phrases: ['returnable bottles', 'refillable bottles', 'refill bottles', 'reuse bottles', 'reuse the bottles', 'wash and reuse'],
    },
    {
      id: 'jobs', chatOnly: true, over: true, q: 'Do you have any jobs?',
      a: 'This site doesn’t list any jobs. You can ask the team by email at info@beveragesafricaltd.com.',
      link: ENQUIRY, words: 'job jobs vacancy vacancies hiring career careers internship recruit recruiting', phrases: ['work for you', 'join your team', 'your cv', 'my cv'],
    },
    {
      id: 'artwork', chatOnly: true, over: true, q: 'Do you design labels and artwork?',
      a: 'Artwork isn’t one of the services listed on this site. Ask the team, and say what you already have.',
      link: ENQUIRY, words: 'artwork graphic branding logo designer', phrases: ['design a', 'design my', 'design our', 'design the', 'design labels', 'label design'],
    },
    {
      id: 'problem', chatOnly: true, over: true, q: 'Something is wrong with my pack',
      a: 'Tell the team what is happening, which drink and pack it is, and when it started. The filling, the closure and the recipe can all be the cause, so the details matter.',
      link: ENQUIRY, words: 'break breaking leak leaking burst bursting bulge bulging swell swollen dent dented rust crack cracking broken faulty defect explode exploding', phrases: ['something is wrong'],
    },
    {
      id: 'robot', chatOnly: true, q: 'Are you a real person?',
      a: 'No, I am an automated assistant. I look for the closest of this site’s written answers, and I can pick the wrong one. For anything else, the team can answer by email.',
      link: ENQUIRY, words: 'robot bot chatbot ai artificial automated chatgpt', phrases: ['are you real', 'are you human', 'are you a person', 'are you a real person', 'are you a human'],
    },
    {
      id: 'hello', chatOnly: true, light: true, q: 'Hello',
      a: 'Hello. Ask me which pack suits your drink, how a project runs, or anything else about packaging.',
      words: 'hi hello hey morning afternoon evening greetings jambo habari', phrases: ['can you help', 'i need help', 'help me'],
    },
    {
      id: 'thanks', chatOnly: true, light: true, q: 'Thank you',
      a: 'You’re welcome. Ask me another, or send the team an enquiry when you’re ready.',
      link: ENQUIRY, words: 'thanks thank cheers asante bye goodbye great perfect', phrases: [],
    },
  ];
})(globalThis);
