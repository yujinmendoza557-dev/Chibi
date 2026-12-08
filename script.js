const books = [
 {title:'Python Crash Course',author:'Eric Matthes',level:'Beginner',category:'Programming',description:'A hands-on introduction to Python fundamentals and building small projects.',keywords:['python','programming','coding','beginner','code']},
 {title:'Clean Code',author:'Robert C. Martin',level:'Intermediate',category:'Programming',description:'Practical guidance on making software code easier to read, maintain, and improve.',keywords:['clean code','software','programming','coding','development']},
 {title:'Think Java',author:'Allen Downey and Chris Mayfield',level:'Beginner',category:'Programming',description:'Introduces Java programming through clear explanations and examples.',keywords:['java','programming','coding','beginner']},
 {title:'Automate the Boring Stuff with Python',author:'Al Sweigart',level:'Beginner',category:'Programming',description:'Learn Python by using it to automate everyday computer tasks.',keywords:['python','automation','programming','coding']},
 {title:'Artificial Intelligence: A Modern Approach',author:'Stuart Russell and Peter Norvig',level:'Advanced',category:'Artificial Intelligence',description:'A comprehensive textbook covering core ideas and methods in artificial intelligence.',keywords:['artificial intelligence','ai','machine learning','robotics']},
 {title:'Life 3.0',author:'Max Tegmark',level:'Intermediate',category:'Artificial Intelligence',description:'Explores possible futures and the societal impact of artificial intelligence.',keywords:['ai','artificial intelligence','future','technology']},
 {title:'Hello Ruby: Adventures in Coding',author:'Linda Liukas',level:'Beginner',category:'Programming',description:'A playful introduction to computational thinking and coding concepts.',keywords:['coding','programming','computational thinking','beginner']},
 {title:'A Short History of Nearly Everything',author:'Bill Bryson',level:'Beginner',category:'Science',description:'An approachable tour of major scientific discoveries and ideas.',keywords:['science','general knowledge','scientific']},
 {title:'The Selfish Gene',author:'Richard Dawkins',level:'Intermediate',category:'Biology',description:'Explains evolutionary biology through the perspective of genes and natural selection.',keywords:['biology','evolution','science']},
 {title:'Calculus Made Easy',author:'Silvanus P. Thompson',level:'Beginner',category:'Mathematics',description:'A classic introduction that makes foundational calculus concepts approachable.',keywords:['math','mathematics','calculus']},
 {title:'The Craft of Research',author:'Wayne C. Booth, Gregory G. Colomb, Joseph M. Williams',level:'Intermediate',category:'Research',description:'A guide to developing research questions, arguments, evidence, and academic writing.',keywords:['research','research paper','methodology','writing']},
 {title:'They Say / I Say',author:'Gerald Graff and Cathy Birkenstein',level:'Beginner',category:'Writing',description:'Teaches useful templates for building arguments and responding to other viewpoints.',keywords:['writing','essay','argument','academic writing']},
 {title:'Research Design',author:'John W. Creswell',level:'Intermediate',category:'Research',description:'Introduces research approaches and helps plan a structured research study.',keywords:['research','methodology','quantitative','qualitative','research design']},
 {title:'Atomic Habits',author:'James Clear',level:'Beginner',category:'Personal Development',description:'Ideas for building helpful routines through small, consistent behavior changes.',keywords:['habits','self improvement','productivity','personal development']},
 {title:'Thinking, Fast and Slow',author:'Daniel Kahneman',level:'Intermediate',category:'Psychology',description:'Explores how people think, make decisions, and experience cognitive biases.',keywords:['psychology','thinking','decision','behavior']},
 {title:'The 7 Habits of Highly Effective Teens',author:'Sean Covey',level:'Beginner',category:'Personal Development',description:'A teen-focused guide to goal-setting, responsibility, and healthy personal habits.',keywords:['teens','student','habits','personal development','productivity']},
 {title:'The Hobbit',author:'J. R. R. Tolkien',level:'Beginner',category:'Fantasy',description:'A fantasy adventure about an unexpected journey, courage, and friendship.',keywords:['fantasy','fiction','adventure','novel']},
 {title:'1984',author:'George Orwell',level:'Intermediate',category:'Fiction',description:'A dystopian novel about power, surveillance, language, and individual freedom.',keywords:['fiction','novel','dystopian','politics']},
 {title:'To Kill a Mockingbird',author:'Harper Lee',level:'Intermediate',category:'Fiction',description:'A novel exploring justice, empathy, morality, and community through a young narrator.',keywords:['fiction','novel','literature','justice']},
 {title:'The Little Prince',author:'Antoine de Saint-Exupéry',level:'Beginner',category:'Fiction',description:'A short illustrated tale about friendship, curiosity, and seeing beyond appearances.',keywords:['fiction','story','novel','philosophy']}
];
const resources = [
 {title:'STATISTIC-DATA.pptx',topic:'Statistics & Data',description:'Study notes related to statistics and data concepts.'},
 {title:'MIDTERM-TOPIC.pptx',topic:'Midterm review',description:'A collection of midterm coverage and review topics.'},
 {title:'Emerging-Technologies.pdf',topic:'Emerging technologies',description:'Learning material covering emerging technology topics.'},
 {title:'VALUES-OF-PHYSICAL-EDUCATION.docx',topic:'Physical education',description:'Course material about values associated with physical education.'},
 {title:'Lesson-9-Non-Numeric-Value-Representation.pdf',topic:'Non-numeric representation',description:'Lesson resource about representing values that are not numeric.'}
];

const API_URL = "https://chibi-backend-e2n8.onrender.com/api/chat";

const messages = document.getElementById("messages");
const form = document.getElementById("chatForm");
const input = document.getElementById("userInput");
const welcome = document.getElementById("welcome");

let chatHistory = [];

function addMessage(text, who = "assistant") {
  const el = document.createElement("div");
  el.className = "message " + who;
  el.textContent = text;
  messages.appendChild(el);
  el.scrollIntoView({ behavior: "smooth", block: "end" });
  return el;
}

function getLibraryContext() {
  const bookList = books.map(book =>
    book.title + " | " + book.author + " | " + book.level + " | " + book.category + " | " + book.description
  ).join("\n");

  const resourceList = resources.map(resource =>
  resource.title + " | " + resource.topic + " | " + resource.description
).join("\n");
 
  return `
AVAILABLE BOOK CATALOG:
${bookList}

AVAILABLE COURSE RESOURCES:
${resourceList}

Recommend books from the available catalog when appropriate.
Do not invent books or claim to have opened course files.
Explain why each recommended book matches the user's topic.
`;
}

async function submitQuery(query) {
  const q = query.trim();
  if (!q) return;

  welcome.style.display = "none";
  addMessage(q, "user");
  input.value = "";

  const typing = addMessage("Chibi is thinking...", "assistant");

  const requestHistory = [
    ...chatHistory,
    {
      role: "user",
      content: getLibraryContext() + "\n\nUser's message: " + q
    }
  ].slice(-20);

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        messages: requestHistory
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Unable to contact Chibi.");
    }

    if (!data.reply) {
      throw new Error("Chibi returned an empty response.");
    }

    typing.remove();
    addMessage(data.reply);

    chatHistory.push(
      { role: "user", content: q },
      { role: "assistant", content: data.reply }
    );

    chatHistory = chatHistory.slice(-18);

  } catch (error) {
    typing.remove();
    addMessage(
      "Sorry! I couldn't connect to my AI service. Please try again later."
    );
    console.error("Chibi connection error:", error);
  }
}

form.addEventListener("submit", event => {
  event.preventDefault();
  submitQuery(input.value);
});

document.querySelectorAll("[data-prompt]").forEach(button => {
  button.addEventListener("click", () => {
    submitQuery(button.dataset.prompt);
  });
});

document.getElementById("newChat").addEventListener("click", () => {
  chatHistory = [];
  messages.innerHTML = "";
  welcome.style.display = "block";
  input.value = "";
  input.focus();
});
