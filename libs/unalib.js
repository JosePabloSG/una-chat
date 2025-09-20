// modulo de ejemplo.

module.exports = {


    // logica que valida si un telefono esta correcto...
    is_valid_phone: function (phone) {
      // inicializacion lazy
      var isValid = false;
      // expresion regular copiada de StackOverflow
      var re = /^[+]*[(]{0,1}[0-9]{1,4}[)]{0,1}[-\s\./0-9]*$/i;
  
      // validacion Regex
      try {
        isValid = re.test(phone);
      } catch (e) {
        console.log(e);
      } finally {
          return isValid;
      }
      // fin del try-catch block
    },
  
    is_valid_url_image: function (url) {
      if (!url || typeof url !== 'string') return false;

      // Whitelist de dominios seguros para imágenes
      var allowedDomains = [
        'imgur.com', 'i.imgur.com',
        'images.unsplash.com', 'unsplash.com',
        'pixabay.com', 'cdn.pixabay.com',
        'pexels.com', 'images.pexels.com',
        'flickr.com', 'live.staticflickr.com'
      ];

      try {
        var urlObj = new URL(url);
        var domain = urlObj.hostname.toLowerCase();

        // Verificar dominio en whitelist
        var isDomainAllowed = allowedDomains.some(function(allowedDomain) {
          return domain === allowedDomain || domain.endsWith('.' + allowedDomain);
        });

        if (!isDomainAllowed) return false;

        // Verificar protocolo HTTPS
        if (urlObj.protocol !== 'https:') return false;

        // Verificar extensión de imagen
        var path = urlObj.pathname.toLowerCase();
        var imageExtensions = /\.(jpg|jpeg|png|gif|bmp|webp)$/i;

        return imageExtensions.test(path);
      } catch (e) {
        return false;
      }
    },
  
    is_valid_yt_video: function (url) {
      if (!url || typeof url !== 'string') return false;

      try {
        var urlObj = new URL(url);
        var domain = urlObj.hostname.toLowerCase();

        // Solo permitir YouTube y Vimeo
        var allowedDomains = ['youtube.com', 'www.youtube.com', 'youtu.be', 'vimeo.com', 'www.vimeo.com'];

        if (!allowedDomains.includes(domain)) return false;

        // Verificar protocolo HTTPS
        if (urlObj.protocol !== 'https:') return false;

        // Validación específica para YouTube
        if (domain.includes('youtube') || domain === 'youtu.be') {
          var ytPattern = /^(?:https:\/\/)?(?:www\.)?(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})$/;
          return ytPattern.test(url);
        }

        // Validación específica para Vimeo
        if (domain.includes('vimeo')) {
          var vimeoPattern = /^https:\/\/(?:www\.)?vimeo\.com\/\d+$/;
          return vimeoPattern.test(url);
        }

        return false;
      } catch (e) {
        return false;
      }
    },
  
    getYTVideoId: function(url){
      if (!this.is_valid_yt_video(url)) return null;

      try {
        var match = url.match(/(?:youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
        return match ? match[1] : null;
      } catch (e) {
        return null;
      }
    },

    getVimeoVideoId: function(url){
      if (!this.is_valid_yt_video(url)) return null;

      try {
        var match = url.match(/vimeo\.com\/(\d+)/);
        return match ? match[1] : null;
      } catch (e) {
        return null;
      }
    },
  
    getEmbeddedCode: function (url){
      if (!this.is_valid_yt_video(url)) return '';

      var urlObj = new URL(url);
      var domain = urlObj.hostname.toLowerCase();

      // YouTube
      if (domain.includes('youtube') || domain === 'youtu.be') {
        var id = this.getYTVideoId(url);
        if (!id) return '';
        return '<iframe width="560" height="315" src="https://www.youtube.com/embed/' + this.escapeHtml(id) + '" frameborder="0" allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture" allowfullscreen sandbox="allow-scripts allow-same-origin allow-presentation"></iframe>';
      }

      // Vimeo
      if (domain.includes('vimeo')) {
        var id = this.getVimeoVideoId(url);
        if (!id) return '';
        return '<iframe src="https://player.vimeo.com/video/' + this.escapeHtml(id) + '" width="560" height="315" frameborder="0" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen sandbox="allow-scripts allow-same-origin allow-presentation"></iframe>';
      }

      return '';
    },
  
    escapeHtml: function(text) {
      if (!text) return '';
      var map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
      };
      return text.replace(/[&<>"']/g, function(m) { return map[m]; });
    },

    getImageTag: function(url){
      if (!this.is_valid_url_image(url)) return '';
      return '<img src="' + this.escapeHtml(url) + '" style="max-height: 400px;max-width: 400px;" loading="lazy" alt="Image">';
    },
  
    validateMessage: function(msg){
      if (!msg || typeof msg !== 'string') {
        return JSON.stringify({ mensaje: '' });
      }

      try {
        var obj = JSON.parse(msg);

        // Validar estructura del objeto
        if (!obj || typeof obj !== 'object') {
          return JSON.stringify({ mensaje: '' });
        }

        // Sanitizar nombre si existe
        if (obj.nombre) {
          obj.nombre = this.escapeHtml(obj.nombre).substring(0, 50);
        }

        // Sanitizar color si existe
        if (obj.color) {
          var colorPattern = /^#[0-9A-Fa-f]{6}$/;
          if (!colorPattern.test(obj.color)) {
            obj.color = '#000000';
          }
        }

        // Procesar mensaje
        if (!obj.mensaje || typeof obj.mensaje !== 'string') {
          obj.mensaje = '';
        } else {
          obj.mensaje = obj.mensaje.trim().substring(0, 2000);

          if(this.is_valid_url_image(obj.mensaje)){
            console.log("Es una imagen!")
            obj.mensaje = this.getImageTag(obj.mensaje);
          }
          else if(this.is_valid_yt_video(obj.mensaje)){
            console.log("Es un video!")
            obj.mensaje = this.getEmbeddedCode(obj.mensaje);
          }
          else{
            console.log("Es un texto!")
            obj.mensaje = this.escapeHtml(obj.mensaje);
          }
        }

        return JSON.stringify(obj);
      } catch (e) {
        console.log('Error processing message:', e);
        return JSON.stringify({ mensaje: '' });
      }
    }
  
  
  
    
    
  
  // fin del modulo
  };
  