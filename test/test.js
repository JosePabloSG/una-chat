var val = require('../libs/unalib');
var assert = require('assert');


describe('unalib', function(){


  describe('funcion is_valid_phone', function(){

    it('deberia devolver true para 8297-8547', function(){

      assert.equal(val.is_valid_phone('8297-8547'), true);

    });

    it('deberia devolver false para 8297p-8547', function(){

      assert.equal(val.is_valid_phone('8297p-8547'), false);

    });

  });


  describe('funcion is_valid_url_image', function(){

    it('deberia devolver false para HTTP no seguro (legacy test)', function(){
      assert.equal(val.is_valid_url_image('http://image.com/image.jpg'), false);
    });

    it('deberia devolver false para dominio no whitelistado (legacy test)', function(){
      assert.equal(val.is_valid_url_image('http://image.com/image.gif'), false);
    });

  });

  describe('funcion is_valid_yt_video', function(){

    it('deberia devolver true para YouTube valido', function(){
      assert.equal(val.is_valid_yt_video('https://www.youtube.com/watch?v=qYwlqx-JLok'), true);
    });

    it('deberia devolver true para YouTube corto', function(){
      assert.equal(val.is_valid_yt_video('https://youtu.be/qYwlqx-JLok'), true);
    });

    it('deberia devolver true para Vimeo valido', function(){
      assert.equal(val.is_valid_yt_video('https://vimeo.com/123456789'), true);
    });

    it('deberia devolver false para URL maliciosa', function(){
      assert.equal(val.is_valid_yt_video('http://malicious.com/watch?v=123'), false);
    });

    it('deberia devolver false para HTTP no seguro', function(){
      assert.equal(val.is_valid_yt_video('http://youtube.com/watch?v=123'), false);
    });

  });

  describe('funcion is_valid_url_image - seguridad', function(){

    it('deberia devolver true para Imgur HTTPS', function(){
      assert.equal(val.is_valid_url_image('https://i.imgur.com/example.jpg'), true);
    });

    it('deberia devolver false para dominio no permitido', function(){
      assert.equal(val.is_valid_url_image('https://malicious.com/image.jpg'), false);
    });

    it('deberia devolver false para HTTP no seguro', function(){
      assert.equal(val.is_valid_url_image('http://imgur.com/image.jpg'), false);
    });

    it('deberia devolver false para extension no valida', function(){
      assert.equal(val.is_valid_url_image('https://imgur.com/script.js'), false);
    });

  });

  describe('funcion validateMessage - XSS protection', function(){

    it('deberia escapar HTML malicioso', function(){
      var input = JSON.stringify({mensaje: '<script>alert("xss")</script>'});
      var result = JSON.parse(val.validateMessage(input));
      assert.equal(result.mensaje.includes('<script>'), false);
    });

    it('deberia limitar longitud de mensaje', function(){
      var longMsg = 'a'.repeat(3000);
      var input = JSON.stringify({mensaje: longMsg});
      var result = JSON.parse(val.validateMessage(input));
      assert.equal(result.mensaje.length <= 2000, true);
    });

    it('deberia validar formato de color', function(){
      var input = JSON.stringify({color: 'javascript:alert(1)', mensaje: 'test'});
      var result = JSON.parse(val.validateMessage(input));
      assert.equal(result.color, '#000000');
    });

  });

});







