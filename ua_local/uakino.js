  // HAOS-only source. Share UA Local's ranking, playlist parser and player.
  UAKinoLib.SOURCES.push({
    id:'uakino_best',name:'UAKino.best',host:'https://uakino.best',
    adapter:{search:function(term,fetchText,doc){
      var host=this.host;
      return fetchText(host+'/search/'+encodeURIComponent(term)+'/',{}).then(function(html){
        var root=doc(html),results=[];
        // A zero-result page still has a carousel of unrelated recommendations.
        var cards=root.querySelectorAll('#dle-content .movie-item.short-item');
        Array.prototype.forEach.call(cards,function(card){
          var a=card.querySelector('a.movie-title[href]');
          if(!a)return;
          var url=a.getAttribute('href').trim().replace(/^http:\/\/uakino\.best\//i,host+'/');
          if(/^\/[^/]/.test(url))url=host+url;
          if(url.indexOf(host+'/')!==0)return;
          var path=url.slice(host.length);
          if(!/^\/(?:filmy|seriesss|animeukr|cartoon)\/(?:[\w-]+\/)*\d+-[^/?#]+\.html$/i.test(path))return;
          function text(sel){var el=card.querySelector(sel);return el?el.textContent.trim():'';}
          var year=text('a[href*="/find/year/"]').match(/(?:19|20)\d{2}/);
          var season=text('.full-season').match(/(\d+)\s*сезон/i)||path.match(/(\d+)-sezon\b/i);
          var series=season||/^\/(?:seriesss\/|cartoon\/cartoonseries\/|animeukr\/anime-series\/)/i.test(path);
          results.push({uaBest:true,url:url,title:a.textContent.trim(),year:year?+year[0]:null,
            type:series?'serial':'film',season:season?+season[1]:null,quality:text('.full-quality')});
        });
        return results;
      });
    }}
  });

  function uaBestOriginal(title,season){
    if(!season)return title;
    // Site metadata combines the English name, a season suffix and sometimes a Cyrillic і.
    var name=uaTerm(title).replace(/([a-z])і(?=[a-z])/gi,'$1i');
    if(/^Ore dake Level Up na Ken$/i.test(name))return name+' / Solo Leveling';
    return name;
  }

  // TMDB may supply only a Japanese original. A known release must also
  // match the site's own English title before we accept the catalog alias.
  function uaBestRelease(p,movie){
    var plan=p.season&&p.original&&releasePlan(movie);
    if(!plan||!plan.slug||!plan.sizes[p.season-1])return false;
    return p.original.split(/\s+\/\s+/).some(function(name){
      return name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')===plan.slug;
    });
  }

  function uaBestVoice(value){
    // 'Le-Doyen (1-8) · Le-Doyen' is one track, not two studios.
    var m=value.match(/^(.+?)\s*\(\d+\s*[-–]\s*\d+\)\s*·\s*(.+)$/);
    return m&&m[1].toLowerCase()===m[2].toLowerCase()?m[2]:value;
  }

  function uaBestQuick(pages,q,identity){
    // Finish playlists for the best matches before requesting more detail pages.
    // An explicit Hikka season is always preferred. Full search keeps every season.
    var rows=pages.filter(function(p){
      return (!q.hikkaSeason||!p.season||p.season===q.hikkaSeason)&&identity(p)>0;
    });
    rows.sort(function(a,b){
      return identity(b)-identity(a)||(a.season||1)-(b.season||1)||b.score-a.score;
    });
    return rows.slice(0,q.serial?2:1);
  }
