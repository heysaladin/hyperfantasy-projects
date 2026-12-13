import 'dotenv/config'
import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL })
const prisma = new PrismaClient({ adapter })

const content = `<p>Most fintech apps look and feel the same. Blue palette, a balance card, a few trust badges, a long onboarding flow asking for everything upfront. The category is serious because money is serious, and design teams tend to play it safe.</p>

<p>Cash App went the other way. It now serves around <strong>60 million monthly active users</strong> in the US, and its most talked-about recent launch is a literal magic wand you can pay with. <strong>3 million people joined the waitlist</strong> to get one. Some of them downloaded Cash App just for it.</p>

<p>In a recent conversation with Mobbin, Cameron Worboys, Head of Product Design at Cash App, opened up the process behind it: the prototypes, the internal tools, the experiments, and how a design team of roughly 20 people ships at a pace that would normally need ten times that headcount.</p>

<h2>The Joke That Became a Product</h2>

<p>The wand started as a joke on the internet. It went viral. When Cash App actually launched it as part of its "Tags" line (physical objects you can tap to pay), the press and creators picked it up immediately.</p>

<p>The insight is simple: <strong>the object markets itself.</strong> Someone pulls out a wand to pay, everyone around them asks what it is, and the loop starts again. No ad budget can buy that kind of reaction.</p>

<p>But Cash App didn't stop at the physical object. They used the <strong>app itself as a distribution channel</strong>, dropping a small animated pattern in the corner of the interface that pushed existing users toward the waitlist. Cameron calls this one of the most underleveraged opportunities in fintech. You already have millions of people opening your app every day. Why aren't you using that surface to create hype?</p>

<p>They also built <strong>World of Wand</strong>, a deliberately "unhinged, borderline pointless" website where you scroll and zap everyday objects (socks, boots, random "doodads") into wild transformations. It wasn't a conversion page. It was a vehicle to find the art direction and keep the energy going before launch. Even the models in the imagery were based on actual team members, part of a set of principles the team wrote on how to use AI in image-making without borrowing anyone else's likeness.</p>

<h2>Prototyping Before the Product Exists</h2>

<p>The design team prototyped the wand experience while the hardware and product were still being figured out. Early prototypes were pixelated and half-formed, and that was the point. <strong>Prototyping was the primary mechanism for finding answers</strong>, not for polishing them.</p>

<p>They built an internal tool around the 3D object to test every state: locked, inactive, unlocked. How much should the wand float and twirl the first time you activate it? How much animation is too much? That tool was real code, handed directly to engineers.</p>

<p>The hardest problem was activation. Give a teenager a magic wand and they won't read the instructions. So the team built an animation showing exactly where to place the tag, and <strong>activation rates went up.</strong> Don't explain it. Show it.</p>

<h2>Onboarding That Asks Less</h2>

<p>Cash App started as a simple way to send money to friends. Then came more products, and onboarding grew with them. Every product owner wanted their own step in the flow, because that step juices their metrics.</p>

<p>Cameron puts it bluntly: <strong>it's very easy to add stuff to a product, and incredibly hard to take it away.</strong> Eventually you look at the flow and realize it's way too long.</p>

<p>The fix was to flip the question. Instead of asking everything upfront, what if Cash App asked a lot less before proving value? Onboarding now starts with <strong>why you came in the first place.</strong></p>

<ul>
  <li>Saw Tags on Instagram? A few taps after download, you're in the tag ordering flow.</li>
  <li>Downloaded to access local rewards in a store? You land in the Neighborhoods flow and, a few taps later, you're on the map earning rewards.</li>
</ul>

<p>The welcome screen is tied directly to the user's intent. <strong>Ask the right information at the right moment</strong>, nothing more. Getting there took <strong>70 experiments.</strong></p>

<h2>Data as Diagnostic, Not Decider</h2>

<p>Seventy experiments might sound like a team that lets numbers make every call. It's the opposite.</p>

<p>Cash App uses <strong>data as a diagnostic</strong>, a way to check whether they're doing the right thing. What they never do is throw four variants out because nobody could decide, then ship whichever wins. Every test needs a <strong>clear hypothesis</strong>: we believe this one is better because of X or Y.</p>

<p>That makes the work more strategic. Data builds confidence in a direction; it doesn't replace having one. And Cameron is honest that plenty of ideas he was bullish on didn't land with customers. The difference now is how quickly they find out, because they can build so fast.</p>

<p>As he puts it: if design were bad for business, none of us would get paid to do this.</p>

<h2>The Best Product Education Is the Product</h2>

<p>A familiar pattern in product teams: a feature isn't getting adoption, so someone decides it must be an education problem. Add a tooltip. Add a tutorial. Add a carousel.</p>

<p>Cameron's view: <strong>if your product is designed well, the best education is the product itself.</strong> A clear "finish setup" module tells you what to do without a walkthrough. Onboarding isn't the sexiest work, but it really, really matters.</p>

<h2>From One App to 60 Million Apps</h2>

<p>The long-term vision is bold: shift from <strong>one Cash App for 60 million customers to 60 million Cash Apps.</strong> Everyone uses the product differently, so the interface and the path through it should be personalized to each person.</p>

<p>It started small. If you bought a pink card, you could make the keypad pink. Now the theme extends further: pick a pink Tag and your whole app theme turns pink. The identity a customer chooses filters into the experience, and that creates a real <strong>sense of ownership.</strong> Customers also design their own cards, drawing on them and making things the team calls some of the most inspiring work around.</p>

<h2>How 20 Designers Ship Like 200</h2>

<p>All of this comes from a team of about 20 designers. A huge app-wide project that used to take <strong>9 to 18 months now takes about 3.</strong> They've never shipped more, with a smaller team than before.</p>

<p>Cameron says being small is a superpower. There's no dedicated design systems team. Instead, they split design work into two types:</p>

<p><strong>Deterministic work.</strong> Grab standard components and solve a user or business problem. Cash App built an <strong>agent-friendly design system</strong> so AI agents inside their internal "Builder Lab" can generate this UI from a prompt using Cash App primitives. Humans move to the reviewer seat. Some solutions go from prompt to production in a day.</p>

<p><strong>Breakthrough work.</strong> This is where highly creative people solve problems without worrying about the system. The question isn't "which component fits?" but "what is the best interface for this problem?" Cameron, who trained as an architect, sees this as where design's true value lives.</p>

<p>Two internal tools make this possible. <strong>Buzz</strong> is where people and their AI agents work side by side, turning the company's knowledge into something accessible. <strong>Protofest</strong> lets anyone in the company prompt a working prototype that mirrors the real product, powered by real data. Want to explore what happens when a user's credit score drops or jumps? You can build it and feel it, instead of describing it in a doc.</p>

<p>In the final weeks of a project, designers are shipping PRs straight to production. One of the top PR contributors on the team is a designer. Every Thursday there's a thread where people screen-record what they're building, which replaces the usual "send me a written update" ritual.</p>

<p>The philosophy underneath: at Block, <strong>design is a strategic asset, not a service.</strong> It's not a PM writing a spec and a designer painting by numbers. The process is nonlinear, and designers understand engineering constraints because they're building alongside engineers. That's how you get details like nearby peer-to-peer payments over Bluetooth, "pouring" money from one phone to another, or a Moneybot input you can swipe up from anywhere.</p>

<h2>Picking What to Build</h2>

<p>If anyone can build anything, someone has to decide what ships. Cameron sees this as a growing role for designers: <strong>you can literally build anything, so the art form now is picking what to build.</strong> Plenty of prototypes never make it to production.</p>

<p>The wand itself proves it. Tags were first proposed by a hardware team four or five years earlier and turned down. The timing wasn't right. Then technology caught up, an old deck resurfaced, and leadership said it was the coolest thing ever. Hundreds of prototypes followed, including ring wands.</p>

<p>The lesson: <strong>a no doesn't always mean no forever. Sometimes it means no for now.</strong> If you believe in an idea, treat it like a startup and keep advocating.</p>

<p>When you do advocate, storytelling matters. Cameron calls it one of the most undervalued skills designers have. You need to tell the same story in different languages: for engineers, for business builders, for other designers. But pitching isn't the only path anymore. With AI tools, designers can simply <strong>build the thing.</strong> As he says, designers don't need permission from anyone to build amazing things.</p>

<h2>What This Means for Product Design</h2>

<ul>
  <li><strong>Use your product as a marketing channel.</strong> Your existing users see your interface every day. That surface can build hype, not just display features.</li>
  <li><strong>Tie onboarding to intent.</strong> Start with why the user came, and delay everything else until you've proven value.</li>
  <li><strong>Test with a hypothesis, not a coin flip.</strong> Data should confirm or challenge a direction, not replace one.</li>
  <li><strong>Show, don't explain.</strong> If a feature needs heavy education, the design probably needs work first.</li>
  <li><strong>Split deterministic work from breakthrough work.</strong> Let systems and agents handle the predictable, and spend human creativity where it actually matters.</li>
</ul>

<h2>The Honest Verdict</h2>

<p>Not every team has Cash App's brand, its young audience, or Block's appetite for weird ideas. That audience gives them creative license most fintech brands don't have. But the core principles travel well: ask less in onboarding, test with intent, prototype with real data, and stop treating design as a service desk.</p>

<p>In a moment full of anxiety about AI and design jobs, Cameron says his team is having more fun than he's ever had in his career. The boring parts are disappearing, and what's left is the work designers actually got into this for.</p>

<p>So here's the question he leaves us with: <strong>if you didn't need permission, what would you build?</strong></p>

<hr />

<p><em>This article was inspired by the Mobbin video "Designing The World's Coolest Fintech App," featuring Cameron Worboys, Head of Product Design at Cash App. Watch the full episode on <a href="https://www.youtube.com/watch?v=-X4L9vnpl3Q" target="_blank" rel="noopener noreferrer">YouTube</a>.</em></p>`

async function main() {
  const blog = await prisma.blog.create({
    data: {
      title: "The Magic Wand Playbook: How Cash App's 20-Person Design Team Ships Like a Startup",
      slug: 'cash-app-magic-wand-playbook',
      excerpt: 'A viral joke turned into a real product with 3 million waitlist signups, an onboarding flow rebuilt across 70 experiments, and a design team that ships code instead of specs. Here\'s what Cash App is doing differently.',
      content,
      tags: ['ux', 'design', 'product', 'fintech', 'onboarding', 'ai'],
      isPublished: false,
      index: 0,
    }
  })

  console.log('✅ Draft article created!')
  console.log('ID:', blog.id)
  console.log('Slug:', blog.slug)
  console.log('Title:', blog.title)
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
