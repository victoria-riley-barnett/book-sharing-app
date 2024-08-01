async function logout() {
    try {
      const response = await fetch('/logout', {
        method: 'GET',
        credentials: 'same-origin'
      });
      if (response.ok) {
        window.location.href = '/';
      } else {
        console.error('Logout failed');
      }
    } catch (error) {
      console.error('Error:', error);
    }
  }