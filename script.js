/* --- GLOBAL VARIABLES --- */
let currentScene = 0;
let safetyScore = 0;
let pendingNextScene = null;

// AUDIO
const bgMusic = new Audio("backgroundmusic.mp3");
bgMusic.loop = true;
bgMusic.volume = 0.1;

const buttonSound = new Audio("button.wav");
buttonSound.volume = 0.6;

const correctSound = new Audio("correct.wav");
correctSound.volume = 0.4;

const wrongSound = new Audio("wrong.wav");
wrongSound.volume = 0.6;

const catMeow = new Audio("catmeow.wav");
catMeow.volume = 0.6;

//SOUND EFFECT LOGIC
let audioStarted = false;
function startAudio() {
  if (!audioStarted) {
    bgMusic.play().catch(() => {
      console.log("Autoplay blocked, will start on interaction");
    });
    audioStarted = true;
  }
}

// --- BUTTON CLICK HELPER ---
function playButtonSound() {
  startAudio();
  buttonSound.currentTime = 0;
  buttonSound.play();
}

// Play button sound for all buttons
document.addEventListener("click", (e) => {
  if (e.target.tagName === "BUTTON") {
    playButtonSound();
  }
});

// Permanent UI elements
const popup = document.getElementById("feedback-popup");
const feedbackText = document.getElementById("feedback-text");
const continueBtn = document.getElementById("continue-btn");
const catCursor = document.getElementById("cat-cursor");

/* --- CURSOR LOGIC --- */
document.addEventListener("mousemove", (e) => {
  if (catCursor) {
    catCursor.style.left = e.clientX + "px";
    catCursor.style.top = e.clientY + "px";
  }
});

/* --- SCENE DATA --- */
const scenes = [
  { 
    id: 0,
    text: "Find out what cat you are online! 🐱\n\nJourney through the digital realm and discover your true online personality.",
    image: "start-page.png",
    choices: [
      { text: "Start Adventure", action: "camera" }
    ]
  },
  { 
    id: 2,
    text: "You are a white cat, peacefully napping in a quiet garden.",
    video: "catsleep.mp4", 
    choices: [
      { text: "Continue", nextScene: 3 }
    ] 
  },
  { 
    id: 3,
    text: "Suddenly, the ground trembles. A glowing portal appears and sucks you in!", 
    image: "catportalframe.png", 
    choices: [
      { text: "Enter the portal", nextScene: 4 }
    ] 
  },
  { 
    id: 4,
    text: "Welcome to the Digital Realm! 🌐\nHere, your choices determine your safety score.", 
    image: "intro.png", 
    choices: [
      { text: "I'm Ready!", nextScene: 5 }
    ] 
  },
  { 
    id: 5,
    text: "You land in the Digital Realm. A friend request appears.", 
    image: "friend-request.png", 
    choices: [
      { text: "✅ Accept", consequence: "risk", nextScene: 6 }, 
      { text: "❌ Decline", consequence: "safe", nextScene: 6 }
    ] 
  },
  { 
    id: 6,
    text: "Before you continue, a wise cat gives you three tips on staying safe." 
  },
  { 
    id: 7,
    text: "⬇️",
    choices: [
      { text: "Continue", nextScene: 8 }
    ] 
  },
  { 
    id: 8,
    text: "Match each situation to how Generative AI is being used.", 
    image: "assets/images/drag_drop_bg.png", 
    choices: [] 
  },
  { 
    id: 9,
    text: "Check messages and react wisely!",
    choices: [], 
    action: "swipeGame" 
  },
  { 
    id: 10,
    text: "You have one last task before your full form!", 
    action: "aiPromptGame" 
  },
  /* --- FINAL RESULT SCENE (ID 12) --- */
  { 
    id: 12,
    text: "", // No text, handled by function
    choices: [] // Buttons handled by function
  }
];

/* --- MAIN ENGINE --- */
function showScene(id) {
  const scene = scenes.find(s => s.id === id);
  if (!scene) return;

  const startScreen = document.getElementById('start-screen');
  const gameContent = document.getElementById('scene-content');
  const cameraScreen = document.getElementById('camera-screen');

  startScreen.style.display = 'none';
  gameContent.style.display = 'none';
  cameraScreen.style.display = 'none';

  if (id === 0) startScreen.style.display = 'flex';
  else gameContent.style.display = 'flex';

  const txt = (id === 0) ? document.getElementById("scene-text") : document.getElementById("scene-text-game");
  const chDiv = (id === 0) ? document.getElementById("choices") : document.getElementById("choices-game");
  const img = (id === 0) ? document.getElementById("scene-image") : document.getElementById("scene-image-game");
  const vid = document.getElementById("scene-video");

  txt.innerText = scene.text;
  chDiv.innerHTML = "";
  img.style.display = "none";
  vid.style.display = "none";
  vid.pause();

  /* --- SPECIAL HANDLERS --- */
  if (id === 6) return handleCheckboxes(chDiv);
  if (id === 8) return handleMatchingGame(chDiv);
  if (id === 7) return handleFlipCard(scene, chDiv);
  if (id === 12) return showFinalResult(gameContent, img, chDiv, txt); // Handle final result

  if (scene.action === "swipeGame") {
    img.style.display = "none";
    return handleSwipeGame(chDiv);
  }
  if (scene.action === "aiPromptGame") {
    img.style.display = "none";
    return handlePromptBuilder(chDiv);
  }

  /* --- MEDIA --- */
  if (scene.video) {
    vid.src = scene.video;
    vid.style.display = "block";
    vid.play();
  } else if (scene.image) {
    img.src = scene.image;
    img.style.display = "block";
  }

  /* --- STANDARD CHOICES --- */
  if (scene.choices) {
    scene.choices.forEach(choice => {
      const btn = document.createElement("button");
      btn.innerText = choice.text;
      btn.onclick = () => {
        if (choice.action === "camera") goToCamera();
        else if (choice.consequence) handleChoice(choice);
        else if (choice.nextScene !== null) showScene(choice.nextScene);
      };
      chDiv.appendChild(btn);
    });
  }
}

/* --- CAMERA & PROFILE --- */
function goToCamera() {
  document.getElementById('start-screen').style.display = 'none';
  document.getElementById('camera-screen').style.display = 'flex'; 
  const video = document.getElementById('webcam');
  navigator.mediaDevices.getUserMedia({ video: true })
    .then(stream => { video.srcObject = stream; })
    .catch(err => alert("Camera blocked or not found."));
}

document.getElementById('snap-btn').onclick = () => {
  const canvas = document.getElementById('photo-canvas');
  const video = document.getElementById('webcam');
  canvas.getContext('2d').drawImage(video, 0, 0, 300, 300);
  
  document.getElementById('player-icon').src = canvas.toDataURL();
  document.getElementById('display-player-name').innerText = document.getElementById('player-name-input').value || "Kitty";
  
  // Initialize Points Display
  updatePointsDisplay();

  document.getElementById('camera-screen').style.display = 'none';
  showScene(2);
};

/* --- SCORE DISPLAY HELPER --- */
function updatePointsDisplay() {
  const header = document.getElementById('player-profile-header');
  if (!header) return;

  // Check if score element already exists
  let scoreSpan = document.getElementById('score-display-span');
  
  // If not, create it
  if (!scoreSpan) {
    scoreSpan = document.createElement('span');
    scoreSpan.id = 'score-display-span';
    scoreSpan.style.marginLeft = "15px";
    scoreSpan.style.fontWeight = "bold";
    scoreSpan.style.fontSize = "18px";
    // DARKER PINK COLOR
    scoreSpan.style.color = "#c2185b"; 
    header.appendChild(scoreSpan);
  }

  // Update text
  scoreSpan.innerText = `Points: ${safetyScore}`;
}

/* --- FINAL RESULT LOGIC --- */
function showFinalResult(container, imgElement, buttonContainer, textElement) {
  // Hide text entirely as requested
  textElement.style.display = "none";
  
  // Determine Cat Breed based on Score
  let resultImage = "result_scottishfold.png"; // Default / Low score

  if (safetyScore >= 15) {
      resultImage = "result_mainecoon.png";
  } else if (safetyScore >= 12) {
      resultImage = "result_shorthair.png";
  } else if (safetyScore >= 9) {
      resultImage = "result_siamese.png";
  } else if (safetyScore >= 5) {
      resultImage = "result_ragdoll.png";
  } else {
      resultImage = "result_scottishfold.png";
  }

  // Setup Image (3:4 Ratio style)
  // 3. Setup Image (Large 3:4 Appearance)
imgElement.src = resultImage;
imgElement.style.display = "block";
imgElement.style.width = "auto"; 

// --- CHANGE THESE TWO LINES ---
imgElement.style.height = "570px";   // Increase this number (e.g., from 480 to 520)
imgElement.style.maxWidth = "95%";   // Ensures it fills the width without touching edges
// ------------------------------

imgElement.style.objectFit = "contain";
imgElement.style.marginBottom = "5px"; // Small gap to make room for the bigger image
  // Create Restart Button
  buttonContainer.innerHTML = ""; // Clear existing
  const restartBtn = document.createElement("button");
  restartBtn.innerText = "🔄 Return to Start";
  restartBtn.style.fontSize = "18px";
  restartBtn.style.padding = "15px 15px";
  restartBtn.style.backgroundColor = "#c2185b"; // Match the dark pink theme
  restartBtn.style.color = "white";
  
  restartBtn.onclick = () => {
    location.reload(); // Reloads page to fully reset game
  };
  buttonContainer.appendChild(restartBtn);
}

/* --- CHECKBOX SCENE --- */
function handleCheckboxes(container) {
  container.innerHTML = "";
  const wiseCatImg = document.createElement("img");
  wiseCatImg.src = "wisecat.png";
  wiseCatImg.alt = "Wise Cat";
  wiseCatImg.style.width = "150px";
  wiseCatImg.style.height = "auto";
  wiseCatImg.style.marginBottom = "20px";
  container.appendChild(wiseCatImg);

  const checkboxWrapper = document.createElement("div");
  checkboxWrapper.classList.add("checkbox-wrapper");

  const tips = [
    "Verify AI-generated information before believing it.",
    "Never share personal details with strangers online.",
    "Be cautious of links sent by unknown users."
  ];

  tips.forEach(tip => {
    const label = document.createElement("label");
    label.classList.add("checkbox-item");
    const cb = document.createElement("input");
    cb.type = "checkbox";
    label.appendChild(cb);
    label.appendChild(document.createTextNode(" " + tip));
    checkboxWrapper.appendChild(label);
  });

  container.appendChild(checkboxWrapper);

  const btn = document.createElement("button");
  btn.innerText = "Continue";
  btn.classList.add("checkbox-continue");
  container.appendChild(btn);

  const checkboxes = checkboxWrapper.querySelectorAll("input");
  const meowSound = new Audio("catmeow.wav");
  meowSound.volume = 0.6;

  checkboxWrapper.addEventListener("change", (e) => {
    const allChecked = Array.from(checkboxes).every(c => c.checked);
    btn.style.visibility = allChecked ? "visible" : "hidden";

    if (e.target.checked) {
      meowSound.currentTime = 0;
      meowSound.play();
    }
  });

  btn.onclick = () => showScene(7); 
}


/* --- MATCHING GAME --- */
function handleMatchingGame(container) {
  container.innerHTML = "";

  const pairs = [
    { left: "You get an instant reply to your message", right: "AI-generated text & chatbots", id: "text" },
    { left: "An app turns your photo into an AI avatar", right: "AI-generated or edited images", id: "image" },
    { left: "A profile messages you but feels too perfect", right: "AI impersonation / fake profiles", id: "fake" }
  ];

  let activeLine = null;
  let startBox = null;
  let matchedCount = 0;

  const instruction = document.createElement("p");
  instruction.innerText = "How to play: Drag a line from the left box to the correct matching box.";
  instruction.style.fontStyle = "italic";
  container.appendChild(instruction);

  const matchContainer = document.createElement("div");
  matchContainer.className = "match-container";

  const leftCol = document.createElement("div");
  leftCol.className = "column";

  const rightCol = document.createElement("div");
  rightCol.className = "column";

  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.style.position = "absolute";
  svg.style.top = "0";
  svg.style.left = "0";
  svg.style.width = "100%";
  svg.style.height = "100%";
  svg.style.pointerEvents = "none";
  svg.id = "match-svg";
  container.style.position = "relative";
  container.appendChild(svg);

  const shuffledRight = [...pairs].sort(() => Math.random() - 0.5);

  pairs.forEach(pair => {
    const leftBox = document.createElement("div");
    leftBox.className = "match-box";
    leftBox.innerText = pair.left;
    leftBox.dataset.id = pair.id;

    leftBox.addEventListener("mousedown", (e) => {
      e.preventDefault();
      const rect = leftBox.getBoundingClientRect();
      const svgRect = svg.getBoundingClientRect();
      const startX = rect.right - svgRect.left;
      const startY = rect.top + rect.height/2 - svgRect.top;

      activeLine = document.createElementNS("http://www.w3.org/2000/svg", "line");
      activeLine.setAttribute("x1", startX);
      activeLine.setAttribute("y1", startY);
      activeLine.setAttribute("x2", startX);
      activeLine.setAttribute("y2", startY);
      activeLine.setAttribute("stroke", "black");
      activeLine.setAttribute("stroke-width", "3");
      svg.appendChild(activeLine);
      startBox = leftBox;
    });

    leftCol.appendChild(leftBox);
  });

  shuffledRight.forEach(pair => {
    const rightBox = document.createElement("div");
    rightBox.className = "match-box";
    rightBox.innerText = pair.right;
    rightBox.dataset.id = pair.id;

    rightCol.appendChild(rightBox);
  });

  matchContainer.appendChild(leftCol);
  matchContainer.appendChild(rightCol);
  container.appendChild(matchContainer);

  document.addEventListener("mousemove", (e) => {
    if (!activeLine) return;
    const svgRect = svg.getBoundingClientRect();
    const x = e.clientX - svgRect.left;
    const y = e.clientY - svgRect.top;
    activeLine.setAttribute("x2", x);
    activeLine.setAttribute("y2", y);
  });

  document.addEventListener("mouseup", (e) => {
    if (!activeLine || !startBox) return;

    const svgRect = svg.getBoundingClientRect();
    const endTarget = document.elementFromPoint(e.clientX, e.clientY);

    if (
      endTarget &&
      endTarget.classList.contains("match-box") &&
      endTarget.dataset.id === startBox.dataset.id &&
      rightCol.contains(endTarget)
    ) {
      // ✅ CORRECT MATCH
      const rect = endTarget.getBoundingClientRect();
      const endX = rect.left - svgRect.left;
      const endY = rect.top + rect.height / 2 - svgRect.top;
      activeLine.setAttribute("x2", endX);
      activeLine.setAttribute("y2", endY);

      startBox.style.opacity = "0.4";
      endTarget.style.opacity = "0.4";
      startBox.style.pointerEvents = "none";
      endTarget.style.pointerEvents = "none";

      matchedCount++;
      activeLine = null;
      startBox = null;

      correctSound.currentTime = 0;
      correctSound.play();
      alert("✅ Correct!");

      if (matchedCount === pairs.length) {
        safetyScore += 5;
        updatePointsDisplay();

        const btn = document.createElement("button");
        btn.innerText = "Continue";
        btn.onclick = () => showScene(9); 
        container.appendChild(btn);
      }
    } else {
      // ❌ WRONG MATCH (PENALTY)
      svg.removeChild(activeLine);
      activeLine = null;
      startBox = null;

      wrongSound.currentTime = 0;
      wrongSound.play();
      
      safetyScore--; // Minus 1 point
      updatePointsDisplay();

      alert("❌ Incorrect! (-1 Point)");
    }
  });
}

function handleFlipCard(scene, container) {
  container.innerHTML = "";
  container.style.position = "relative";

  const card = document.createElement("div");
  card.style.width = "300px";
  card.style.height = "180px";
  card.style.margin = "60px auto";
  card.style.perspective = "1000px";
  card.style.cursor = "pointer";

  const inner = document.createElement("div");
  inner.style.width = "100%";
  inner.style.height = "100%";
  inner.style.position = "relative";
  inner.style.transformStyle = "preserve-3d";
  inner.style.transition = "transform 0.6s";

  const front = document.createElement("div");
  front.style.position = "absolute";
  front.style.width = "100%";
  front.style.height = "100%";
  front.style.backfaceVisibility = "hidden";
  front.style.background = "#ffffff";
  front.style.borderRadius = "16px";
  front.style.boxShadow = "0 6px 16px rgba(0,0,0,0.2)";
  front.style.display = "flex";
  front.style.alignItems = "center";
  front.style.justifyContent = "center";
  front.style.fontSize = "16px";
  front.style.fontWeight = "bold";
  front.innerText = "Click to reveal a fact about AI!";

  const back = document.createElement("div");
  back.style.position = "absolute";
  back.style.width = "100%";
  back.style.height = "100%";
  back.style.backfaceVisibility = "hidden";
  back.style.background = "#fff";
  back.style.borderRadius = "16px";
  back.style.boxShadow = "0 6px 16px rgba(0,0,0,0.2)";
  back.style.transform = "rotateY(180deg)";
  back.style.display = "flex";
  back.style.alignItems = "center";
  back.style.justifyContent = "center";
  back.style.padding = "20px";
  back.style.textAlign = "center";
  back.innerText = "Remember: some chats are AI-generated and some profiles are fake."

  inner.appendChild(front);
  inner.appendChild(back);
  card.appendChild(inner);
  container.appendChild(card);

  let flipped = false;

  card.addEventListener("click", () => {
    if (flipped) return;
    flipped = true;
    inner.style.transform = "rotateY(180deg)";
    catMeow.currentTime = 0;
    catMeow.play();

    const btn = document.createElement("button");
    btn.innerText = "Continue";
    btn.style.marginTop = "50px";
    btn.onclick = () => showScene(8); 
    container.appendChild(btn);
  });
}

/* --- CHOICE FEEDBACK --- */
function handleChoice(choice) {
  safetyScore += (choice.consequence === "safe") ? 1 : -1;
  feedbackText.innerText = (choice.consequence === "safe") ? "✅ Safe Choice!" : "⚠️ Risky Choice.";

  updatePointsDisplay(); 

  pendingNextScene = choice.nextScene;

  catMeow.currentTime = 0;
  catMeow.play();

  popup.classList.remove("hidden");
}

continueBtn.onclick = () => {
  popup.classList.add("hidden");
  showScene(pendingNextScene);
};

/* --- SWIPE-TO-REACT GAME --- */
function handleSwipeGame(container) {
  container.innerHTML = "";
  container.style.position = "relative";
  container.style.display = "flex";
  container.style.justifyContent = "center";
  container.style.alignItems = "center";
  container.style.minHeight = "500px"; 

  const cards = [
    { sender: "DBS Alerts", message: "Your DBS account has been suspended.\nVerify now to avoid permanent closure.\nLink expires in 10 minutes.", correct: "left" },
    { sender: "SingPost", message: "We missed your delivery.\nPlease confirm your address here.", correct: "left" },
    { sender: "Shopee Support", message: "Hi! We noticed unusual activity on your account.\nReply YES to confirm this was you.", correct: "right" },
    { sender: "Grab Rewards", message: "You’ve been selected for a cashback reward 🎉\nReply to claim now.", correct: "left" },
    { sender: "DBS", message: "Your card ending 1234 was used for $12.50 at FairPrice.\nNot you? Call the number on the back of your card.", correct: "right" },
    { sender: "GrabFood", message: "Your rider is nearby.\nPlease be ready to receive your order.", correct: "right" }
  ];

  let currentCardIndex = 0;

  const correctSound = new Audio("correct.wav");
  const wrongSound = new Audio("wrong.wav");
  const catMeow = new Audio("catmeow.wav");

  const instructionPopup = document.createElement("div");
  instructionPopup.className = "swipe-instruction-popup";
  instructionPopup.style.position = "fixed";
  instructionPopup.style.top = "50%";
  instructionPopup.style.left = "50%";
  instructionPopup.style.transform = "translate(-50%, -50%)";
  instructionPopup.style.backgroundColor = "#fff";
  instructionPopup.style.padding = "20px";
  instructionPopup.style.borderRadius = "12px";
  instructionPopup.style.boxShadow = "0 4px 12px rgba(0,0,0,0.2)";
  instructionPopup.style.textAlign = "center";
  instructionPopup.style.zIndex = "1000";

  instructionPopup.innerHTML = `
    <p><strong>Swipe-to-React!</strong></p>
    <p>Swipe LEFT to Block & Report ❌</p>
    <p>Swipe RIGHT to Verify & Reply ✅</p>
  `;

  const startBtn = document.createElement("button");
  startBtn.innerText = "Start Game";
  startBtn.style.marginTop = "10px";
  startBtn.onclick = () => {
    instructionPopup.remove();
    showCard(currentCardIndex);
  };
  instructionPopup.appendChild(startBtn);
  document.body.appendChild(instructionPopup);

  const cardEl = document.createElement("div");
  cardEl.className = "swipe-card";
  cardEl.style.position = "relative";
  cardEl.style.transform = "translateY(40px)"; 
  cardEl.style.transition = "none";
  cardEl.style.backgroundColor = "#ffdadaff";
  cardEl.style.borderRadius = "20px";
  cardEl.style.padding = "20px";
  cardEl.style.width = "280px";
  cardEl.style.height = "400px"; 
  cardEl.style.boxShadow = "0 8px 16px rgba(0,0,0,0.2)";
  cardEl.style.cursor = "grab";
  cardEl.style.userSelect = "none";
  cardEl.style.textAlign = "left";
  cardEl.style.zIndex = "10";

  container.appendChild(cardEl);

  const leftHint = document.createElement("div");
  leftHint.innerText = "Block & Report ⬅️";
  leftHint.style.position = "absolute";
  leftHint.style.left = "10px";
  leftHint.style.top = "35%";
  leftHint.style.transform = "translateY(-50%)";
  leftHint.style.fontSize = "14px";
  leftHint.style.fontWeight = "bold";
  leftHint.style.color = "red";
  container.appendChild(leftHint);

  const rightHint = document.createElement("div");
  rightHint.innerText = "Verify & Reply ➡️";
  rightHint.style.position = "absolute";
  rightHint.style.right = "10px";
  rightHint.style.top = "35%";
  rightHint.style.transform = "translateY(-50%)";
  rightHint.style.fontSize = "14px";
  rightHint.style.fontWeight = "bold";
  rightHint.style.color = "green";
  container.appendChild(rightHint);

  const catReaction = document.createElement("p");
  catReaction.style.position = "absolute";
  catReaction.style.top = "10px";
  catReaction.style.left = "50%";
  catReaction.style.transform = "translateX(-50%)";
  catReaction.style.fontSize = "18px";
  catReaction.style.fontWeight = "bold";
  catReaction.style.color = "#333";
  container.appendChild(catReaction);

  function showCard(index) {
    if (index >= cards.length) {
      showEndPopup();
      return;
    }
    const card = cards[index];
    cardEl.innerHTML = `
      <p style="font-weight:bold;">${card.sender}</p>
      <p>${card.message.replace(/\n/g,"<br>")}</p>
      <p style="font-size:12px; color:gray;">${new Date().toLocaleTimeString()}</p>
      <div style="position:absolute; bottom:10px; left:10px; width:40px; height:40px; background:red; border-radius:50%; display:flex; align-items:center; justify-content:center; color:white; font-weight:bold;">✖️</div>
      <div style="position:absolute; bottom:10px; right:10px; width:40px; height:40px; background:green; border-radius:50%; display:flex; align-items:center; justify-content:center; color:white; font-weight:bold;">✅</div>
    `;
    cardEl.style.transform = "translateY(40px) rotate(0deg)";
    cardEl.style.transition = "none";
  }

  let isDragging = false;
  let startX, startY;

  cardEl.addEventListener("mousedown", (e) => {
    isDragging = true;
    startX = e.clientX;
    startY = e.clientY;
    cardEl.style.cursor = "grabbing";
  });

  document.addEventListener("mousemove", (e) => {
    if (!isDragging) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    cardEl.style.transform =
  `translate(${dx}px, calc(40px + ${dy}px)) rotate(${dx / 15}deg)`;

  });

  document.addEventListener("mouseup", (e) => {
    if (!isDragging) return;
    isDragging = false;
    cardEl.style.cursor = "grab";

    const dx = e.clientX - startX;
    let swiped = null;
    if (dx < -100) swiped = "left";
    else if (dx > 100) swiped = "right";

    if (!swiped) {
      cardEl.style.transform = "translate(-50%, -50%) rotate(0deg)";
      return;
    }

    const card = cards[currentCardIndex];
    if (swiped === card.correct) {
      correctSound.currentTime = 0;
      correctSound.play();
      catMeow.currentTime = 0;
      catMeow.play();
      catReaction.innerText = "Good instinct! 🐾";
    } else {
      // ❌ WRONG SWIPE (PENALTY)
      wrongSound.currentTime = 0;
      wrongSound.play();
      catReaction.innerText = "Risk of Scam‼️";
      safetyScore--; // Minus 1
      updatePointsDisplay();
    }

    const flyX = swiped === "left" ? "-150%" : "150%";
    cardEl.style.transition = "transform 0.5s ease-out";
    cardEl.style.transform = `translate(${flyX}, -50%) rotate(${swiped === "left" ? -30 : 30}deg)`;

    setTimeout(() => {
      currentCardIndex++;
      showCard(currentCardIndex);
      catReaction.innerText = "";
    }, 500);
  });

  function showEndPopup() {
    const popup = document.createElement("div");
    popup.className = "swipe-instruction-popup";
    popup.style.position = "fixed";
    popup.style.top = "50%";
    popup.style.left = "50%";
    popup.style.transform = "translate(-50%, -50%)";
    popup.style.backgroundColor = "#fff";
    popup.style.padding = "20px";
    popup.style.borderRadius = "12px";
    popup.style.boxShadow = "0 4px 12px rgba(0,0,0,0.2)";
    popup.style.zIndex = "1000";

    popup.innerHTML = `<p>🎉 You’re scam-savvy!</p>`;
    const btn = document.createElement("button");
    btn.innerText = "Continue";
    btn.onclick = () => {
      safetyScore += 5;           
      updatePointsDisplay();      
      popup.remove();
      showScene(10);  
    };
    popup.appendChild(btn);
    document.body.appendChild(popup);
  }
}


/* --- PROMPT BUILDER GAME (Wide Box + Clear Text) --- */
function handlePromptBuilder(container) {
  container.innerHTML = "";
  container.style.width = "100%";
  container.style.height = "100%";
  container.style.display = "flex";
  container.style.flexDirection = "column";
  container.style.alignItems = "center";
  container.style.justifyContent = "flex-start"; 
  container.style.padding = "10px";
  container.style.gap = "8px"; 

  // Header Area
  const textHeader = document.createElement("div");
  textHeader.style.textAlign = "center";
  textHeader.style.marginBottom = "5px";

  const instruction = document.createElement("p");
  instruction.innerText = "Build your final form!";
  instruction.style.fontWeight = "bold";
  instruction.style.margin = "0"; 
  instruction.style.fontSize = "20px"; // Slightly larger

  const subInstruction = document.createElement("p");
  subInstruction.innerText = "Add details to the AI prompt below:";
  subInstruction.style.margin = "0"; 
  subInstruction.style.fontSize = "15px";
  subInstruction.style.color = "#444";

  textHeader.appendChild(instruction);
  textHeader.appendChild(subInstruction);
  container.appendChild(textHeader);

  // Layout Wrapper
  const mainRow = document.createElement("div");
  mainRow.style.display = "flex";
  mainRow.style.flexDirection = "row";
  mainRow.style.alignItems = "center";
  mainRow.style.justifyContent = "center";
  mainRow.style.gap = "20px";
  mainRow.style.width = "95%";
  container.appendChild(mainRow);

  // Left Column: Image
  const imageCol = document.createElement("div");
  imageCol.style.flex = "1.2"; 
  imageCol.style.display = "flex";
  imageCol.style.justifyContent = "center";

  const imagePreview = document.createElement("img");
  imagePreview.src = "firstimage.png";
  imagePreview.style.width = "100%";
  imagePreview.style.maxWidth = "250px"; 
  imagePreview.style.maxHeight = "250px"; 
  imagePreview.style.objectFit = "contain";
  imagePreview.style.borderRadius = "12px";
  imagePreview.style.boxShadow = "0 4px 10px rgba(0,0,0,0.1)";
  imageCol.appendChild(imagePreview);
  mainRow.appendChild(imageCol);

  // Right Column: Wider Prompt & Button
  const rightCol = document.createElement("div");
  rightCol.style.flex = "1.5"; // Increased flex to allow wider box
  rightCol.style.display = "flex";
  rightCol.style.flexDirection = "column";
  rightCol.style.alignItems = "center";
  rightCol.style.gap = "10px";
  mainRow.appendChild(rightCol);

  // Wider, fixed-size prompt box
  const promptBox = document.createElement("div");
  promptBox.style.border = "2px solid #c2185b";
  promptBox.style.padding = "12px";
  promptBox.style.borderRadius = "8px";
  promptBox.style.width = "240px";  // Widened from 160px
  promptBox.style.height = "180px"; // Slightly shorter to keep vertical space
  promptBox.style.overflowY = "auto";
  promptBox.style.backgroundColor = "#fff";
  promptBox.style.fontSize = "16px"; // Bigger text
  promptBox.style.fontStyle = "italic";
  promptBox.style.lineHeight = "1.4";
  promptBox.style.wordWrap = "break-word";
  promptBox.innerText = "A white cat";
  rightCol.appendChild(promptBox);

  const details = [
    "studio ghibli style",
    "with glowing blue eyes",
    "standing on a floating platform",
    "in a magical digital world",
    "with sparkles around the cat",
  ];

  const images = [
    "prompt_stage_1.png",
    "prompt_stage_2.png",
    "prompt_stage_3.png",
    "prompt_stage_4.png",
    "prompt_stage_5.png"
  ];

  let detailIndex = 0;

  const addBtn = document.createElement("button");
  addBtn.innerText = "Add Detail +";
  addBtn.style.width = "160px";
  addBtn.style.padding = "10px";
  addBtn.style.cursor = "pointer";
  rightCol.appendChild(addBtn);

  const submitBtn = document.createElement("button");
  submitBtn.innerText = "Submit your picture!";
  submitBtn.style.display = "none";
  submitBtn.style.width = "160px";
  submitBtn.style.padding = "10px";
  submitBtn.style.backgroundColor = "#c2185b";
  submitBtn.style.color = "white";
  submitBtn.style.fontWeight = "bold";
  rightCol.appendChild(submitBtn);

  submitBtn.onclick = () => {
    safetyScore += 5;          
    updatePointsDisplay();     
    showScene(12); 
  };

  addBtn.onclick = () => {
    if (detailIndex < details.length) {
      promptBox.innerText += ", " + details[detailIndex];
      imagePreview.src = images[detailIndex];
      detailIndex++;
      promptBox.scrollTop = promptBox.scrollHeight;
    }

    if (detailIndex === details.length) {
      addBtn.style.display = "none";
      submitBtn.style.display = "block";
    }
  };
}

/* --- INITIAL CALL --- */
showScene(0);