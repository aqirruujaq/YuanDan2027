class Fish {
  constructor(name, num, price) {
    this.name = name;
    this.num = num;
    this.price = price;
  }
}

class FishSet {
  constructor() {
    this.crucian = new Fish("鲫鱼", 0, 1);
    this.grass = new Fish("草鱼", 0, 2);
    this.common = new Fish("鲤鱼", 0, 3);
    this.ribbonfish = new Fish("带鱼", 0, 10);
    this.sea_bass = new Fish("鲈鱼", 0, 20);
    this.cod = new Fish("鳕鱼", 0, 30);
    this.crayfish = new Fish("小龙虾", 0, 100);
    this.hairy_crab = new Fish("大闸蟹", 0, 200);
    this.king_crab = new Fish("帝王蟹", 0, 300);
    this.cloudfish = new Fish("cloudfish", 0, 1000);
    this.gitfish = new Fish("gitfish", 0, 10000);
  }
}

class SkillSet {
  constructor() {
    this.find_fresh = false;
    this.find_sea = false;
    this.find_sky = false;
    this.find_artificial = false;
    this.auto_fish = false;
  }
}

class AreaProbability {
  constructor() {
    this.fresh = 0.5;
    this.sea = 0.0;
    this.artificial = 0.0;
    this.sky = 0.0;
  }
}

function to_percent(num) {
  return (num * 100).toFixed(2) + "%";
}

class Save {
  constructor() {
    this.auto_save = false;
    this.skill_set = new SkillSet();
    this.fish_set = new FishSet();
    this.area_probability = new AreaProbability();
    this.coin = 0.0;
  }
}

function save_game(game_save) {
  localStorage.setItem("fish", JSON.stringify(game_save));
}

function hard_reset() {
  if (confirm("确定要硬重置吗？这会完全删除所有游戏记录！")) {
    localStorage.clear();
    alert("已完成硬重置");
    location.reload();
  }
}

// Load and Save game save
const raw = localStorage.getItem("fish");
let void_game_save = new Save();
const game_save = raw
  ? Object.assign(void_game_save, JSON.parse(raw))
  : void_game_save;

function save() {
  save_game(game_save);
}

// Auto save
let auto_save_ele = document.getElementById("autosave");
let autosaveID = undefined;
function set_auto_save() {
  if (game_save.auto_save) {
    auto_save_ele.textContent = "开";
    autosaveID = setInterval(() => {
      save();
    }, 5000);
  } else {
    auto_save_ele.textContent = "关";
    clearInterval(autosaveID);
  }
}
set_auto_save();
function toggle_auto_save() {
  game_save.auto_save = !game_save.auto_save;
  set_auto_save();
}

// Render left column
let left_column = document.getElementById("left_column");
for (const fish_name in game_save.fish_set) {
  let empty = document.createElement("div");
  empty.classList.add("flex1");
  let space = document.createElement("div");
  space.classList.add("width10");
  let row = document.createElement("div");
  row.classList.add("flex");
  let fish_name_ele = document.createElement("div");
  fish_name_ele.textContent = game_save.fish_set[fish_name].name;
  // Use globalThis to store the number of fish.
  globalThis[fish_name] = document.createElement("div");
  globalThis[fish_name].textContent = game_save.fish_set[fish_name].num;
  row.append(fish_name_ele, empty, globalThis[fish_name], space);
  left_column.append(row);
}

// Render right column
// area
let area = 0;

function area_btm_color() {
  document.getElementById(area).classList.add("grey");
}

area_btm_color();

function select_area(num) {
  if (rod) {
    toggle_rod();
  }
  document.getElementById(area).classList.remove("grey");
  area = num;
  area_btm_color();
  set_probability();
  update_area_info();
}

// Set probability element
let probability = document.getElementById("probability");
function current_probability() {
  switch (area) {
    case 0:
      return game_save.area_probability.fresh;
    case 1:
      return game_save.area_probability.sea;
    case 2:
      return game_save.area_probability.artificial;
    case 3:
      return game_save.area_probability.sky;
  }
}

function set_probability() {
  probability.textContent = to_percent(current_probability());
}

let area_info = document.getElementById("area_info");

function update_area_info() {
  switch (area) {
    case 0:
      area_info.textContent = "这里能钓上来鲫鱼，草鱼，鲤鱼";
      break;
    case 1:
      area_info.textContent = "这里能钓上来带鱼，鲈鱼，鳕鱼";
      break;
    case 2:
      area_info.textContent = "这里能钓上来小龙虾，大闸蟹，帝王蟹";
      break;
    case 3:
      area_info.textContent = "这里能钓上来cloudfish，gitfish";
      break;
  }
}
update_area_info();
set_probability();

// fishing
let fish_btm = document.getElementById("fishing");
// Indicates whether the fish has taken the hook.
let hook = false;
// Indicates the rod state.
let rod = false;
let fishingID = null;
function toggle_rod() {
  if (current_probability() == 0.0) {
    add_info("你尚未发现该区域无法钓鱼！");
    return;
  }
  if (rod) {
    fish_btm.textContent = "抛竿";
    add_info("你收杆了");
    clearInterval(fishingID);
    if (hook) {
      hook = false;
      add_fish();
    }
  } else {
    fish_btm.textContent = "收杆";
    add_info("你抛竿了");
    fishingID = setInterval(fishing, 1000);
  }
  rod = !rod;
}

function add_fish() {
  let rng = gen_num();
  switch (area) {
    case 0:
      if (decision(rng, 0.0, 0.5)) {
        game_save.fish_set.crucian.num += 1;
        globalThis.crucian.textContent = game_save.fish_set.crucian.num;
      } else if (decision(rng, 0.5, 0.7)) {
        game_save.fish_set.grass.num += 1;
        globalThis.grass.textContent = game_save.fish_set.grass.num;
      } else if (decision(rng, 0.7, 1.0)) {
        game_save.fish_set.common.num += 1;
        globalThis.common.textContent = game_save.fish_set.common.num;
      }
      break;
    case 1:
      if (decision(rng, 0.0, 0.5)) {
        game_save.fish_set.ribbonfish.num += 1;
        globalThis.ribbonfish.textContent = game_save.fish_set.ribbonfish.num;
      } else if (decision(rng, 0.5, 0.7)) {
        game_save.fish_set.sea_bass.num += 1;
        globalThis.sea_bass.textContent = game_save.fish_set.sea_bass.num;
      } else if (decision(rng, 0.7, 1.0)) {
        game_save.fish_set.cod.num += 1;
        globalThis.cod.textContent = game_save.fish_set.cod.num;
      }
      break;
    case 2:
      if (decision(rng, 0.0, 0.5)) {
        game_save.fish_set.crayfish.num += 1;
        globalThis.crayfish.textContent = game_save.fish_set.crayfish.num;
      } else if (decision(rng, 0.5, 0.7)) {
        game_save.fish_set.hairy_crab.num += 1;
        globalThis.hairy_crab.textContent = game_save.fish_set.hairy_crab.num;
      } else if (decision(rng, 0.7, 1.0)) {
        game_save.fish_set.king_crab.num += 1;
        globalThis.king_crab.textContent = game_save.fish_set.king_crab.num;
      }
      break;
    case 3:
      if (decision(rng, 0.0, 0.1)) {
        game_save.fish_set.gitfish.num += 1;
        globalThis.gitfish.textContent = game_save.fish_set.gitfish.num;
      } else if (decision(rng, 0.1, 1.0)) {
        game_save.fish_set.cloudfish.num += 1;
        globalThis.cloudfish.textContent = game_save.fish_set.cloudfish.num;
      }
      break;
  }
}

function decision(rng, start, end) {
  return rng >= start && rng < end;
}

function gen_num() {
  return Math.random();
}

// Determine what kind of fish you will catch.
function fishing() {
  switch (area) {
    case 0:
      if (gen_num() > game_save.area_probability.fresh) {
        hook = true;
        add_info("有鱼上钩了！");
        if (game_save.skill_set.auto_fish) {
          toggle_rod();
          if (game_save.skill_set.auto_fish) {
            toggle_rod();
          }
        }
      } else {
        hook = false;
        add_info("水面风平浪静");
      }
      break;
    case 1:
      if (gen_num() > game_save.area_probability.sea) {
        hook = true;
        add_info("有鱼上钩了！");
        if (game_save.skill_set.auto_fish) {
          toggle_rod();
          if (game_save.skill_set.auto_fish) {
            toggle_rod();
          }
        }
      } else {
        hook = false;
        add_info("水面风平浪静");
      }
      break;
    case 2:
      if (gen_num() > game_save.area_probability.artificial) {
        hook = true;
        add_info("有鱼上钩了！");
        if (game_save.skill_set.auto_fish) {
          toggle_rod();
          if (game_save.skill_set.auto_fish) {
            toggle_rod();
          }
        }
      } else {
        hook = false;
        add_info("水面风平浪静");
      }
      break;
    case 3:
      if (gen_num() > game_save.area_probability.sky) {
        hook = true;
        add_info("有鱼上钩了！");
        if (game_save.skill_set.auto_fish) {
          toggle_rod();
          if (game_save.skill_set.auto_fish) {
            toggle_rod();
          }
        }
      } else {
        hook = false;
        add_info("水面风平浪静");
      }
      break;
  }
}

let info = document.getElementById("info");
// fishing info
function add_info(string) {
  let text = document.createElement("div");
  text.textContent = string;
  info.prepend(text);
}

function clear_info() {
  info.innerHTML = "";
}

// Shop UI
let coin = document.getElementById("coin");
coin.textContent = game_save.coin;

function sell() {
  let price = 0;
  for (const fish_name in game_save.fish_set) {
    price +=
      game_save.fish_set[fish_name].num * game_save.fish_set[fish_name].price;

    game_save.fish_set[fish_name].num = 0;
    globalThis[fish_name].textContent = 0;
  }
  add_info("卖了" + price + "元");
  game_save.coin += price;
  coin.textContent = game_save.coin;
}

// skill
function sn(id, price, name) {
  let element = document.getElementById(id);
  if (game_save.skill_set[name]) {
    element.classList.add("purchased");
  }
  return function () {
    if (game_save.coin >= price && !game_save.skill_set[name]) {
      game_save.coin -= price;
      game_save.skill_set[name] = true;
      coin.textContent = game_save.coin;
      element.classList.add("purchased");
      add_info("已购买" + name);
      return true;
    } else {
      if (game_save.coin < price) {
        add_info("你的钱不够" + price + "元");
      }
      return false;
    }
  };
}

// skill auto fish
let s1 = sn("s1", 10, "auto_fish");

// find_map
function snm(id, price, name) {
  let snt = sn(id, price, name);
  return function () {
    if (snt()) {
      game_save.area_probability[name.split("_")[1]] += 0.5;
    }
  };
}
let s2 = snm("s2", 100, "find_sea");
let s3 = snm("s3", 1000, "find_artificial");
let s4 = snm("s4", 10000, "find_sky");

function s5() {
  if (game_save.fish_set.gitfish.num >= 1) {
    game_save.fish_set.gitfish.num -= 1;
    globalThis.gitfish.textContent = game_save.fish_set.gitfish.num;
    alert("恭喜钓上来gitfish游戏结束");
    game_save.coin = +Infinity;
    coin.textContent = game_save.coin;
  } else {
    add_info("你没有gitfish");
  }
}
