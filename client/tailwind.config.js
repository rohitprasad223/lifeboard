export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['Inter', 'system-ui', 'sans-serif'] },
      colors: {
        primary: { 50:'#f0f4ff',100:'#e0e9ff',200:'#c7d7fe',300:'#a5b4fc',400:'#818cf8',500:'#6366f1',600:'#4f46e5',700:'#4338ca',800:'#3730a3',900:'#312e81' }
      },
      boxShadow: {
        card: '0 1px 3px rgba(0,0,0,0.04),0 1px 2px rgba(0,0,0,0.03)',
        soft: '0 2px 12px rgba(99,102,241,0.25)',
        glow: '0 0 20px rgba(99,102,241,0.4)',
      },
      animation: {
        'spin-smooth': 'spin 0.8s linear infinite',
        'fade-up':    'fadeUp 0.4s ease both',
        'fade-in':    'fadeIn 0.3s ease both',
        'scale-in':   'scaleIn 0.3s cubic-bezier(0.34,1.56,0.64,1) both',
        'slide-left': 'slideLeft 0.35s ease both',
        wiggle:       'wiggle 0.5s ease',
        glow:         'glow 2s ease-in-out infinite',
        float:        'float 3s ease-in-out infinite',
        'bounce-in':  'bounceIn 0.5s cubic-bezier(0.34,1.56,0.64,1) both',
      },
      keyframes: {
        fadeUp:    { from:{opacity:0,transform:'translateY(16px)'},    to:{opacity:1,transform:'translateY(0)'} },
        fadeIn:    { from:{opacity:0},                                  to:{opacity:1} },
        scaleIn:   { from:{opacity:0,transform:'scale(0.85)'},          to:{opacity:1,transform:'scale(1)'} },
        slideLeft: { from:{opacity:0,transform:'translateX(-20px)'},    to:{opacity:1,transform:'translateX(0)'} },
        wiggle:    { '0%,100%':{transform:'rotate(0deg)'},'20%':{transform:'rotate(-8deg)'},'40%':{transform:'rotate(8deg)'},'60%':{transform:'rotate(-5deg)'},'80%':{transform:'rotate(5deg)'} },
        glow:      { '0%,100%':{boxShadow:'0 0 8px rgba(99,102,241,0.3)'},'50%':{boxShadow:'0 0 24px rgba(99,102,241,0.7)'} },
        float:     { '0%,100%':{transform:'translateY(0)'},'50%':{transform:'translateY(-6px)'} },
        bounceIn:  { from:{opacity:0,transform:'scale(0.3)'},to:{opacity:1,transform:'scale(1)'} },
      }
    }
  },
  plugins: []
}
