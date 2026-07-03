(function () {
  var VERSION = '20260624-studio-unified';
  var ADMIN_HOME = '/admin';
  var LOGIN = '/login?next=' + encodeURIComponent(ADMIN_HOME);

  function isPreview() {
    return location.protocol === 'file:';
  }

  function requiredRole() {
    return document.documentElement.getAttribute('data-auth-require') || '';
  }

  function roleAllowed(required, actual) {
    var map = {
      user: ['user', 'staff', 'admin', 'founder', 'newapi-admin'],
      staff: ['staff', 'admin', 'founder', 'newapi-admin'],
      admin: ['staff', 'admin', 'founder', 'newapi-admin'],
      founder: ['founder', 'newapi-admin'],
      internal: ['staff', 'admin', 'founder', 'newapi-admin']
    };
    var allowed = map[required] || map.staff;
    return allowed.indexOf(actual) >= 0;
  }

  function redirect(url) {
    location.replace(url);
  }

  function finish(role, data) {
    document.documentElement.setAttribute('data-auth-role', role);
    document.documentElement.removeAttribute('data-auth-pending');
    document.documentElement.setAttribute('data-auth-ready', VERSION);
    try {
      document.dispatchEvent(new CustomEvent('spart:user-loaded', { detail: data }));
    } catch (_) {}
  }

  function tryNewApiAdmin(need) {
    return fetch('/api/user/self', {
      credentials: 'include',
      headers: { 'cache-control': 'no-store' }
    })
      .then(function (r) {
        if (!r.ok) throw new Error('newapi_' + r.status);
        return r.json();
      })
      .then(function (body) {
        var user = body && body.data;
        if (!user || user.role !== 100) throw new Error('not_admin');
        if (!roleAllowed(need, 'newapi-admin')) {
          redirect(ADMIN_HOME);
          return;
        }
        finish('newapi-admin', user);
      });
  }

  var need = requiredRole();
  if (!need || isPreview()) return;

  document.documentElement.setAttribute('data-auth-pending', '1');

  fetch('/api/me', {
    credentials: 'include',
    headers: { 'cache-control': 'no-store' }
  })
    .then(function (r) {
      if (!r.ok) throw new Error('auth_' + r.status);
      return r.json();
    })
    .then(function (data) {
      var role = (data && data.user && data.user.role) || 'user';
      if (!roleAllowed(need, role)) {
        redirect(ADMIN_HOME);
        return;
      }
      finish(role, data.user);
    })
    .catch(function () {
      tryNewApiAdmin(need).catch(function () {
        try {
          localStorage.removeItem('spart_session');
          localStorage.removeItem('spart-session');
        } catch (_) {}
        redirect(LOGIN);
      });
    });
})();
