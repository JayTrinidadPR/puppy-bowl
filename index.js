// === Constants ===
const BASE = "https://fsa-puppy-bowl.herokuapp.com/api";
const COHORT = "/2511-FTB-CT-WEB-PT-Justin"; 
const API = BASE + COHORT;

// === State ===
let players = [];
let teams = [];
let selectedPlayer = null;

// helper
function rerender() {
  render();
}

// === API Calls ===

async function getPlayers() {
  try {
    const res = await fetch(`${API}/players`);
    const json = await res.json();
    players = json.data.players;
    rerender();
  } catch (err) {
    console.error("getPlayers error:", err);
  }
}

async function getPlayer(id) {
  try {
    const res = await fetch(`${API}/players/${id}`);
    const json = await res.json();
    selectedPlayer = json.data.player;
    rerender();
  } catch (err) {
    console.error("getPlayer error:", err);
  }
}

async function getTeams() {
  try {
    const res = await fetch(`${API}/teams`);
    const json = await res.json();
    teams = json.data.teams;
    rerender();
  } catch (err) {
    console.error("getTeams error:", err);
  }
}

async function addPlayer({ name, breed, teamId }) {
  try {
    const body = { name, breed };
    // optional team assignment: only include if not empty
    if (teamId) body.teamId = Number(teamId);

    const res = await fetch(`${API}/players`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    const json = await res.json();

    if (!res.ok) {
      console.error("addPlayer failed:", json);
      alert(json?.error?.message ?? "Failed to add puppy.");
      return;
    }

    await getPlayers();
  } catch (err) {
    console.error("addPlayer error:", err);
  }
}

async function removePlayer(id) {
  try {
    const res = await fetch(`${API}/players/${id}`, {
      method: "DELETE",
    });

    const json = await res.json();

    if (!res.ok) {
      console.error("removePlayer failed:", json);
      alert(json?.error?.message ?? "Failed to remove puppy.");
      return;
    }

    selectedPlayer = null;
    await getPlayers();
    rerender();
  } catch (err) {
    console.error("removePlayer error:", err);
  }
}

// === Components ===

function PlayerListItem(player) {
  const $li = document.createElement("li");
  $li.className = "player-card";

  $li.innerHTML = `
    <button class="player-btn">
      <img src="${player.imageUrl}" alt="${player.name}" />
      <div class="player-name">${player.name}</div>
    </button>
  `;

  $li.querySelector("button").addEventListener("click", () => getPlayer(player.id));
  return $li;
}

function PlayerList() {
  const $section = document.createElement("section");
  $section.className = "roster";

  const $h2 = document.createElement("h2");
  $h2.textContent = "Roster";

  const $ul = document.createElement("ul");
  $ul.className = "player-list";
  $ul.replaceChildren(...players.map(PlayerListItem));

  $section.append($h2, $ul);
  return $section;
}

function PlayerDetails() {
  const $section = document.createElement("section");
  $section.className = "details";

  const $h2 = document.createElement("h2");
  $h2.textContent = "Puppy Details";

  // No selection yet
  if (!selectedPlayer) {
    const $p = document.createElement("p");
    $p.className = "empty-details";
    $p.textContent = "Select a puppy from the roster to see more info.";
    $section.append($h2, $p);
    return $section;
  }

  const teamName = selectedPlayer.team?.name ?? "Unassigned";

  const $card = document.createElement("div");
  $card.className = "details-card";
  $card.innerHTML = `
    <h3>${selectedPlayer.name} #${selectedPlayer.id}</h3>
    <img src="${selectedPlayer.imageUrl}" alt="${selectedPlayer.name}" />
    <p><strong>Breed:</strong> ${selectedPlayer.breed}</p>
    <p><strong>Status:</strong> ${selectedPlayer.status}</p>
    <p><strong>Team:</strong> ${teamName}</p>
    <button class="danger">Remove from roster</button>
  `;

  $card.querySelector("button").addEventListener("click", () => {
    removePlayer(selectedPlayer.id);
  });

  $section.append($h2, $card);
  return $section;
}

function NewPlayerForm() {
  const $section = document.createElement("section");
  $section.className = "new-player";

  const $h2 = document.createElement("h2");
  $h2.textContent = "Add a Puppy";

  const $form = document.createElement("form");
  $form.innerHTML = `
    <label>
      Name
      <input name="name" required />
    </label>

    <label>
      Breed
      <input name="breed" required />
    </label>

    <label>
      Team (optional)
      <select name="teamId">
        <option value="">Unassigned</option>
      </select>
    </label>

    <button type="submit">Add to roster</button>
  `;

  // Optional challenge: map teams into <option> using append
  const $select = $form.querySelector('select[name="teamId"]');
  const options = teams.map((team) => {
    const $opt = document.createElement("option");
    $opt.value = team.id;
    $opt.textContent = team.name;
    return $opt;
  });
  $select.append(...options);

  $form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const data = new FormData($form);
    const name = (data.get("name") ?? "").toString().trim();
    const breed = (data.get("breed") ?? "").toString().trim();
    const teamId = (data.get("teamId") ?? "").toString();

    await addPlayer({ name, breed, teamId });
    $form.reset();
  });

  $section.append($h2, $form);
  return $section;
}

// === Render ===
function render() {
  const $app = document.querySelector("#app");

  $app.innerHTML = `
    <header>
      <h1>Puppy Bowl Admin</h1>
    </header>
    <main class="layout">
      <div id="left"></div>
      <div id="right"></div>
    </main>
  `;

  const $left = $app.querySelector("#left");
  const $right = $app.querySelector("#right");

  $left.replaceChildren(PlayerList());
  $right.replaceChildren(PlayerDetails(), NewPlayerForm());
}

// === Init ===
async function init() {
  await getTeams();   // for the optional select
  await getPlayers(); // roster
  render();
}

init();
