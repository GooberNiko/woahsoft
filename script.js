// WoahSoft scripts

function get(id) { return document.getElementById(id); }

// music on the home page
if (get('songs')) {
  var player = new Audio();
  var buttons = get('songs').getElementsByTagName('button');

  var stopMusic = function () {
    player.pause();
    for (var i = 0; i < buttons.length; i++) buttons[i].className = '';
    get('playing').innerHTML = 'nothing playing';
  };

  for (var i = 0; i < buttons.length; i++) {
    buttons[i].onclick = function () {
      stopMusic();
      this.className = 'on';
      get('playing').innerHTML = 'playing: ' + this.innerHTML;
      player.src = this.getAttribute('data-src');
      var started = player.play();
      if (started) started.catch(function (e) {
        if (e.name != 'AbortError') get('playing').innerHTML = "it won't play, sorry";
      });
    };
  }
  player.onended = stopMusic;
  get('stop').onclick = stopMusic;
}

// how many times you came here (just you, it's saved in your browser)
if (get('visits')) {
  try {
    var n = parseInt(localStorage.getItem('woahsoft.visits') || '0', 10) + 1;
    localStorage.setItem('woahsoft.visits', n);
    get('visits').innerHTML = 'You have been here ' + n + (n == 1 ? ' time.' : ' times.');
  } catch (e) {}
}

// guestbook. doesn't save anything
if (get('book')) {
  get('book').onsubmit = function () {
    var name = get('gname').value, site = get('gsite').value, msg = get('gmsg').value;
    if (!msg) { get('gnote').innerHTML = 'you forgot the message'; return false; }

    var box = document.createElement('div');
    box.className = 'guest';
    var add = function (tag, cls, text) {
      var el = document.createElement(tag);
      el.className = cls;
      el.appendChild(document.createTextNode(text));
      box.appendChild(el);
    };
    add('span', 'who', name || 'somebody');
    add('span', 'when', ' - just now');
    if (site) add('div', 'when', site);
    add('div', '', msg);
    get('entries').insertBefore(box, get('entries').firstChild);
    this.reset();
    get('gnote').innerHTML = 'thank you!! it\'s down there';
    return false;
  };
}

// credits. they scroll along with the song
if (get('roll')) {
  var theme = get('theme'), screen_ = get('screen'), go = get('go');

  var move = function () {
    var end = get('theend');
    var last = end.offsetTop - get('roll').offsetTop + end.offsetHeight / 2 - screen_.clientHeight / 2;
    var part = Math.min(1, theme.currentTime / ((theme.duration || 55) - 3));
    get('roll').style.marginTop = Math.round(screen_.clientHeight - (screen_.clientHeight + last) * part) + 'px';
    if (!theme.paused) requestAnimationFrame(move);
  };

  go.onclick = function () {
    if (!theme.paused) { theme.pause(); return; }
    theme.play().then(function () {
      screen_.className = 'rolling';
      screen_.scrollTop = 0;
      go.innerHTML = 'Pause';
      move();
    }, function () { go.innerHTML = "it won't play, sorry"; });
  };
  theme.onpause = function () { go.innerHTML = 'Keep going'; };
  theme.onended = function () { go.innerHTML = 'Roll them again'; };
}
