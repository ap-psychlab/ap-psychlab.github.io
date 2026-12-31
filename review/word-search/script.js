// Word Search — game logic
// Terms come from ../../shared/data/terms.js through APPSYCH_TOPICS.terms() (active terms); the
// shared topic picker keeps only the chosen course's terms and topics. Title bar and ⓘ come from
// ../../shared/ui.js. "New puzzle…" opens the setup dialog (#setup); the topic picker and the term
// picker (../../shared/term-picker.js) open on top of it, and their choices apply only on Start
// puzzle. A term list replaces topics as the source of terms and skips the course filter.
//
// Address options (setup options are written only when they differ from DEFAULTS; ?board= and
// ?course= are always written; a link with ?board= or any setup option takes its whole setup
// from the address, missing options meaning the defaults):
//   ?level=easy|medium|hard   ?size=WxH (e.g. 26x18)   ?count=<terms>   ?hints=off   ?match=off
//   ?title=<text, URL-encoded>   ?board=<6-digit board code>   ?course= (read by ui.js)
//   ?board=<code>-<number> (123456-3): puzzle 3 of that board's class set ("Class set versions")
//   ?terms=<term ids, comma-separated> (a chosen term list; unknown ids are dropped)
//   ?groups=, ?ced=, ?all (written by the topic picker; with ?board= in the address, no topic
//   options means All topics, not the saved topics)
// Test options: ?dev (the "Developer tools" card under the board, the size readout, every course
// in the course menu), ?seed=<number> (board codes come from a seeded stream, so a whole run of
// boards repeats). Neither is saved or written by this page.
// Saved on the device: "word-search.square", the board size the player dragged (none: automatic);
// "word-search.setup", the last setup started (the address wins), without
// any term list (a list lives only in the address and the saved board); "word-search.boards",
// the boards in progress ("Saved boards" below); "results.word-search", finished results
// (shared/results.js; "Finished results" below; nothing is recorded under ?seed or ?dev).
(function () {
  "use strict";

  const TOPICS = window.APPSYCH_TOPICS;
  const UI = window.APPSYCH_UI;
  const PICKER = window.APPSYCH_TOPIC_PICKER;
  const TERM_PICKER = window.APPSYCH_TERM_PICKER;   // optional: without it, no "Choose terms…"
  const $ = (id) => document.getElementById(id);
  if (!TOPICS || !UI || !PICKER || !window.APPSYCH_TERMS) {
    $("note").textContent = "The term bank didn't load. Check that shared/data/terms.js and topics.js exist.";
    $("newBtn").disabled = true;
    return;
  }
  const BANK = TOPICS.terms();
  const Q = new URLSearchParams(location.search);
  const DEV = Q.has("dev");
  document.querySelectorAll('.icon-btn[data-ui="close"]').forEach((b) => { if (!b.innerHTML.trim()) b.innerHTML = UI.icons.close; });

  // ---------- Blocklist (one-way hashed) ----------
  // Words are stored only as 32-bit FNV-1a hashes (base 36) of their uppercase letters,
  // so the list can't be read from the source. A rare hash collision just rerolls a harmless
  // filler letter.
  const BLOCK_HASHES = "duhg,tocn,272jf,2ih8i,2mjio,3t85a,4mjj2,6cefd,bc9fr,bhst0,bvdzi,c8si0,ciri4,d3eng,gls4m,hswkj,ijaa8," +
    "iwjb2,kd5qp,l5g4t,q9pfk,r1zjm,rxl31,sb3e4,trmcw,u4bqe,uxrze,w7cqt,xd4up,xgrii,y3gax,zpsxl,11glxf,11i" +
    "5m4,12kzoi,139i1s,13baxm,13r81v,148cwi,14mo94,15mmge,17ybj9,19chb2,19x5xk,1boabi,1bvh6e,1c7pmw,1cbs1" +
    "p,1d5j5t,1do3fd,1h4o4u,1h4pje,1jx4p3,1kjvin,1laf2e,1lhm45,1n4v6o,1o0n9y,1pzfdl,1rplo9,1tyugj,1uwiuh," +
    "1v518w,1vg6b4,1xlsgh,1znyqp,203pi3,20qxmv,20u8u4,20zrt6,22xgst,23zm5o,24sz6o,26qqhm,29is5q,2aa0d1,2a" +
    "jjzg,2c4ovx,2e8wjy,2g6jfh,2hbht6,2hzoia,2i5eqj,2inum0,2ljeur,2moib0,2objlr,2pbgnc,2pseb5,2rdrpv,2two" +
    "c9,2w7djw,2zpbta,302tkx,3164z7,31ofwo,324z9g,32dtuh,35d9ux,35ly7y,36qhrg,387ht2,3bup1t,3c5msa,3i1a47" +
    ",3ixvxo,3kd28d,3ni29b,3olqsq,3p8l6b,3qpmog,3umoyn,3v18m0,3we83v,3wh7b6,3xf5qy,3xtcr2,3y7miv,3zar4c,3" +
    "zfyr1,40nquv,419602,41tryp,467g1f,485nyq,48lafp,4c43pg,4cv2r5,4d2hix,4deke4,4fhxo6,4g7d2b,4gxhik,4jd" +
    "0ih,4ks4xy,4ky6ef,4l360k,4m3pef,4m65l8,4ml6r8,4ndkyl,4nxmi3,4rrz35,4s6uyu,4te16c,4u2vo4,4w0t79,4w65f" +
    "v,4wp04e,4wxw9w,4ygpla,4youmr,4zmrvf,507pta,517c9v,53clrh,53wm21,55ytfq,56nqrk,57re78,580rm7,58cjwy," +
    "599a6e,59v3dx,5bhm8x,5bjyxn,5cyknf,5ddtzu,5ei5oy,5en2cd,5esyos,5ftsko,5gexk0,5htamy,5ij1nt,5mjpip,5n" +
    "5na7,5ogxo9,5pm860,5qpfj8,5s7fuu,5tj6za,5tt51b,5vpddf,5wgnpg,5wphwj,5x71b2,5xl71b,5xr0yj,60hhg4,60r1" +
    "8n,60xhl3,61y5g2,658oqd,65q9bq,664hv4,66g6ri,66n1sg,67iwln,6938jv,6c4m1t,6ddssg,6el40v,6fi65o,6hw9wk" +
    ",6jizz4,6ma8bk,6mfva7,6mynlh,6psnow,6sco2t,6t1uwb,6t3n59,6tbb9m,6wde9m,6wpf8u,6xe767,6y81fn,6yi514,6" +
    "zxxe2,72ydgn,73sin0,757n8w,76coqz,77070w,77fp8u,78nx8z,796w6j,79avlo,7bi0kb,7bir95,7bk1k6,7hkldv,7i0" +
    "7y6,7j9joo,7jmu6k,7ke8h4,7lhdfa,7loamd,7mb4zo,7nsdha,7rl1xc,7rx0ll,7s63xs,7t3o5c,7tmb4u,7vywta,84w4c" +
    "o,86i0ak,89dgpc,89pcas,8afdl1,8drtsi,8e3fet,8e4da0,8ebgvf,8etmfj,8eu68h,8f8lxa,8gprav,8h6kdd,8hrj3u," +
    "8hy541,8ixe24,8k3i3c,8kx8y6,8ky17u,8lifui,8maatr,8o5930,8qpczu,8s5the,8xfkpq,8yexud,8zn033,8zpb66,8z" +
    "wdgg,904uhs,90x4iw,91ymd2,92n3il,92ukia,93y2ez,97o23e,9a0wuz,9bkv9z,9bu94u,9ddk3s,9eccpk,9f3hlu,9fmx" +
    "7x,9idcjt,9ig1lo,9keiqb,9lscoj,9lyrcq,9mqhhe,9n1sj7,9n70aj,9na9bk,9ose1n,9qs3og,9soxp2,9v8ov9,9xvmxd" +
    ",9y1h9f,a2fqdg,a3hxxy,a56vda,a6rrmb,a8fsb9,a8vifr,a9c5bb,aav0kj,afvy63,agk82l,ahcp2p,aho4vc,aidhc0,a" +
    "iieyk,ak58k2,akio4x,aklhr0,alffrs,alsmig,ampkk8,aqor76,arklyy,asy582,atdbt2,atpj7c,au2n6y,avbqsj,avg" +
    "dck,avhxlj,aw3lom,ax58h0,azb7j5,b0vb4o,b3v1yt,b3xi7h,b4y56h,b5nuq8,b7p5fg,b9mt7p,baorav,bbnizk,bbzl1" +
    "w,bckv30,bcopro,bcu675,beks2i,bfvhnx,bgjxm9,bjbkup,bjireh,bkophj,bl7ajy,bl9728,bmlznk,brbe2t,brfk3s," +
    "buf8mu,buvknk,bwuwvn,bytozh,bzgha4,c478ee,c4jy1z,c4xuq4,c6btt8,c9g2z3,caqyp7,cbewao,cbf7vz,ccikbs,cd" +
    "fpm5,cdn3v7,cdtu6r,cf5jj5,cgzp1q,chdvmi,chs1s0,chx54e,cif36b,cimyda,ckwx26,cl6o0w,clo2sn,cm275r,cmcs" +
    "9a,cnc06l,cnphgi,co6pxy,corezt,cot051,cqkg7a,cqo6ca,cr0v13,csnr44,csopb8,ctdydh,cusg1o,cv290u,cvdiw8" +
    ",cw7d9x,cws1y6,cztqqw,d0316g,d256m5,d2cnvm,d2dhcv,d4gpnk,d7g19s,d96vzn,dd5wqj,ddm7ky,dezsjw,dfbysk,d" +
    "hfz9a,dj4hvn,dkp4cb,dlvjfu,dmgo1g,dmpnnl,dndyj9,dp3fzt,dp52ss,dqhkr0,ds6vne,dsctk8,dtcvtt,dyer4o,dzh" +
    "5jx,e0jqzo,e0q5bo,e0regt,e13r97,e1zax1,e4k80b,e7lxqb,e7qanh,e7yuxe,e80lpg,e9202z,e9o03q,eb6asb,ebxlc" +
    "9,ed6tkm,ehehz2,ehf1l1,eijlpp,ejnvsc,ejwug2,ejzrok,el58m5,emqq9e,emu9yv,enmlbx,eraah6,esbz8h,et4gmk," +
    "et4ph4,etjwl5,eurhq7,evy3zy,ewfdpx,ex9ke6,f0r311,f1jtqs,f26z5p,f3g204,f58b9t,f5950z,f6oksq,f7n4uv,f9" +
    "4a0n,f9l26k,f9ml5o,faiuw1,fcmxb6,fdfabt,ff90eu,fi2ntt,fjz21o,fl42e3,fl7nev,fmx0c3,fnfify,fnvb54,fpkq" +
    "j4,fprsos,fpwx2v,fqt1sl,fspli1,ftpu1y,fu2l4e,fu6csf,fu9cib,fusiyp,fvfd5z,fw5dni,fwo2od,fx0u8c,fxujb2" +
    ",fyisi2,fyombm,g00dd2,g1kd53,g1t90j,g2eszz,g2jlux,g9hjkt,gba43j,gbgwsi,gdc5ag,gic9iy,gjldn5,gjqni0,g" +
    "lf9ss,glu0c3,gmkzow,gmwncp,gn57ic,gnc53m,gnr62j,gp6p16,gphx4x,gpnhww,gr7h44,gritne,gsodlj,gv7i78,gwi" +
    "447,gwuh4u,gx1w6h,gxbk1s,gxgsgq,gxurqt,gze4u5,h36cvs,h3cc6z,h4otxi,h6crp7,h755vp,h7imuy,h7mi9b,h8ord" +
    "k,h9qf3r,ha40yc,hal8tr,hcij49,heak2k,hfap45,hg2std,hgjxtm,hgybcw,hicbvj,hkdk8g,hkk7mj,hlzz3z,hmyjt7," +
    "hostfu,hoye7e,hqdaos,hqh80r,hrijxl,hscv7e,ht48g4,hwseja,hy1dpf,i1561m,i1xeij,i5vnv0,i6tegi,i7847i,i7" +
    "fx3t,i8bp0r,i95dl6,i9dqcq,i9ktjh,ibep21,icbq9p,ie957i,ifxyyr,igt05h,ih3e6e,ihntmi,ihsy0l,iiwurq,ikzk" +
    "r1,imi2mf,imo8wi,in75jy,ioftbf,iouizj,ioxtns,iqlv8e,it8x2y,iv2nfq,iw5y4o,iwfeid,ixr7dv,iy5tsk,iyh17i" +
    ",iyn82i,iz4yfg,j03tbe,j13kql,j1rf11,j1z7ps,j2bk6u,j2dcej,j2i9kp,j2qx0u,j3v215,j4ypq9,j6q2eo,j76icy,j" +
    "8q6q4,jar6gz,jb7mtp,jbyq4q,jccbll,jeuf9s,jf4og8,jff08i,jgputh,jhvor7,jigl5x,jiq7hd,jitb5e,jm7dmc,jmg" +
    "j8k,jn4tu9,jpb1ig,jqg000,jrz1hm,js30ui,js4i4v,jsv9xy,jt4x73,jtkecx,jtu9oo,juewo8,jvvt5l,jw2icv,jwkuv" +
    "8,jy2kse,jz3ypv,k1q2jt,k212fn,k2slge,k3hz55,k6cm0t,k707j7,k8l5d1,k9ufam,kava37,kb5e6o,kb9lx2,kbmcik," +
    "kc0o7j,kc62em,kc9jle,kcsj7i,ke4gn9,kep8s0,kh1zad,ki6vta,kjf0ya,klrbt1,klrm8e,kngw53,knn7v6,kqe5pk,kr" +
    "bnzw,ku665u,kuewkg,kunvbf,kv4fot,kxav2i,kxt3w7,kypekb,l0cj2n,l0xvgj,l17eaw,l1afur,l319ke,l32dhr,l3ni" +
    "hl,l4bn3u,l4tuge,l53ca8,l5qj6z,l6i8rs,l6njlh,l7oomr,lafakz,lb4h6k,lb9qjs,lbd1xp,lbkj4o,lco41j,leubb2" +
    ",lf42q7,lh46kw,lhcfvg,lhij3n,lj6ww8,ll9on5,lm4rsc,lmcy8r,lmr97f,lmvscz,lndfq6,loyo5q,lp50tg,lr3nmt,l" +
    "rzcc4,ls6ld5,lu496p,luky1k,lv55pl,lw1jlm,lxhx0f,lz6y1x,m0kjry,m1ta66,m20h4q,m21vjj,m2z4zv,m3aq6w,m43" +
    "zyk,m6d86k,m6id7u,m7c6wu,m7eqoy,m8050j,m8sfjz,m8xwpf,ma3z2x,maorzs,mb2v0r,mbcnay,mcdwsy,mcjue5,md9pq" +
    "z,mdwvu9,me9523,megvnm,mexf1z,mipiu7,mjojnu,mjpwik,mk7bra,mks7pv,mo6mm8,mobg4o,mq8pfq,mrbui2,msus23," +
    "mt3049,muuib6,mwe4c8,mwfqav,mz4ki1,mzwm6e,n0viqr,n1mfyx,n3o6yr,n3y38r,n4e139,n4u1ht,n61ngl,n7c43b,n8" +
    "fqlx,n91fnk,na53oz,nackkm,nas5uh,nazycc,nbfx22,nbs3ej,nbtvsd,nctzg1,nd5mne,ndd6v7,ng5nve,ni3k2r,nidi" +
    "98,nimnea,nj1ao9,nkoy8s,nl3pon,nm3lul,nmihcf,nn42ey,nngu45,nnjhz4,nnm31a,no62wn,noo9hq,np0vhm,np6qfv" +
    ",np7s61,nplqi6,npv4yh,nqtzn8,nqxfkf,nrr276,nu63g8,nvhhuw,nw39d0,nwq5s1,nyigy2,nyl8br,nzjely,o0ekfi,o" +
    "0nbmo,o2bbip,o3fifo,o40p8l,o4w7vd,o50gig,o524eu,o5hr1x,o6pnes,o7stgc,o7wny2,o85yal,o8dqfs,o8hf0u,oay" +
    "xcq,obi62h,oc1ydn,oc5o5d,ocu0ze,odezj8,odpw4a,odzek4,oemk0o,oh95ug,ohfsmr,oikiux,ojlzul,okdk2d,ol8yq" +
    "h,on29ma,oo5nyu,oop8ne,op4292,oq9ac4,oraxpk,os7em9,oseiqc,otxel4,ouzzbg,oxeo1o,oy52fy,oyep9c,ozqhmj," +
    "p0pbvt,p12kqs,p12oub,p13r5s,p1n8uo,p36452,p4lbbm,p5urok,p6vwk0,p7dsm5,p7kelj,p7obz1,p8ztoz,papxc1,pc" +
    "5sei,pfsras,pgrol8,phlc87,phpgcw,pj2fuq,pjcmp5,pjx53k,pk3aq1,plubyk,pm21l2,pmgm5b,pmv5d0,pmykj4,pn99" +
    "hk,pnwa5s,po288r,pou124,ppbcr2,ppfp1o,pq0szw,pqxukz,ptyak1,pwspqg,px1eox,pxfc9u,pz4gmt,pz9le5,q0ezg5" +
    ",q1ss0w,q2ha8q,q2iug0,q2jljb,q3onmt,q427qe,q46wuh,q4fetw,q520rw,q7yzst,q83ypk,q87xhj,qa852h,qd5q2z,q" +
    "hdyrg,qhppyx,qhv0qy,qiyc87,qj09rj,qk8woa,qkzb2x,qle9jy,qm40pi,qmdh29,qqf72i,qr7o9g,qsx769,qti0zo,qtl" +
    "snp,qtuvah,qtxjy1,qtyird,qu91yu,quw0rr,qv2g2o,qvxmud,qw2him,qwgtt4,qxq85l,r0nq1k,r0w3ta,r2z97p,r4h7z" +
    "h,r5asnt,r5fd1t,r71jjg,r763tq,r8qjj6,rc14rr,rcvd1s,rdf68d,rdt4zt,rea810,rfrjvw,rgb4i3,rj883n,rjxgue," +
    "rk6o31,rm5xz2,rmw096,rnii8m,ro5te9,rpl5tm,rqcrh4,rs9dxt,rtiygv,ruix8g,ruobbc,rwo5tc,rwvly5,rxwxw1,rz" +
    "ui6g,s0w439,s3g04t,s5s31t,s7ckws,s8mbna,s9mx1k,se4ix5,sf3jc5,sf6bd2,sgflv0,si8ygc,si9njc,sm34s9,sm9h" +
    "pe,smbe1j,smbn47,spu5vo,sqe4o7,sqj7t2,sr6je1,srpyce,srw64q,srwmbr,st1z02,strr8y,suu2ft,svtx6q,svyqo5" +
    ",swend3,swmeun,sym24f,syup96,szd4jm,szqsi8,t0vr6g,t4bghi,t64s9h,t66fxy,t7dcsl,t8ok5y,t9htno,ta4egb,t" +
    "cbqxk,tceayp,td3qtg,tflk65,th8n49,thohkx,ti37ty,tjieik,tjn0vv,tk0z6n,tkh5r7,tkyw73,tn6czx,totgsj,tpk" +
    "ysj,tx0509,u117pw,u2j3j8,u5iv6l,u5skmn,u63359,u6djg8,ub1ayy,uch353,ucq0vj,ud0r6y,ues16w,ugvab2,uhmb5" +
    "a,ujo5rl,ukgwc7,ukhmo8,ulnjnc,uoo9ia,uormvv,upq57y,uqiqw1,usa9of,usjjc4,usofrn,usr6u9,ut8q0t,uuibyf," +
    "uv00st,uxflbp,uxonui,uzoaip,uzpnxp,v0grx8,v12foc,v2boxi,v2pqzx,v4msu0,v4tk9b,v6pgtx,v73vne,v78j81,v7" +
    "o9jh,v80upv,v8yvdz,vau3dz,vc3t72,vck7mk,vexy21,vje8iv,vmnvip,vni6nc,vo2k4c,voev78,vosws9,vp5go1,vqj5" +
    "f8,vr67so,vskv2q,vst9zf,vsvpqv,vtjl6s,vu97hr,vva45u,vvcj3z,vvg0sk,vx3bu6,vxekfw,vxq65e,vy99rj,vyunw2" +
    ",vzfsot,vzy9dc,w3ms1d,w3tes2,w3y810,w587jb,w76o6x,w8atip,w8nba5,w9e3sn,wd4msd,wd7qds,wdgsvu,wdqoq1,w" +
    "e2a41,wg2fnb,wh75k8,wi2mqc,wia9jk,wiym1t,wj00t4,wnuu46,wo03p1,wp4bvp,wq2sl4,wr9avt,wrcz79,wtq06b,wtw" +
    "d13,wtyikz,wtzdka,wupugj,wv2ure,wvj0j2,wxps0r,wylite,wyqxtd,wznnsw,x03oid,x045bi,x0oqkd,x33305,x4585" +
    "h,x4fwku,x522eq,x5kxjb,x5mmf0,x5rgvm,x7bv22,x8b3ql,xainpc,xetkhq,xfjl6w,xgo2ds,xh7c4i,xhj54y,xkr26w," +
    "xldhzv,xo92dh,xotjlt,xpnxjv,xrt2du,xs3mxs,xspd2y,xy53ou,xzs35y,y0bnzj,y1mcz2,y3l5my,y4hmyr,y5orm3,y5" +
    "wagd,y61tyj,y6t3nn,y7jtoq,ya01oy,ybyyr1,yc4sio,ych6gt,yd4hak,ye5apl,yebbjy,yfklz3,ygx8nx,yh13h0,yi6h" +
    "ir,yis0fx,yj39u9,yj3l1a,yj4849,ykpax5,ykvh8e,yln08z,ynkbtc,ynpuzy,yoooxb,yp5plp,yq6qzg,ys05dk,yugu0y" +
    ",yuo6gs,yvd8h0,yvmvt4,yvpfps,yx312p,yxcfcg,yxi8gl,yyl5f6,yysynt,yz1fjw,z18jdc,z1epdk,z36nve,z3hqpl,z" +
    "3ue4v,z40pit,z54yac,z8q3dz,zaowxp,zbfpe0,zcui74,zd3ffs,zd8dzi,zdazyi,zdo20x,zdw0qt,zeqwxr,zesqzm,zgq" +
    "cq2,zh0ctf,zis5y4,zkm6xf,zli1lb,zlm141,zpidi2,zpxv76,zq0etf,zqpxh8,zs1oaf,zt516t,ztud3p,zv0gj7,zwnpy" +
    "m,zwp906,zwxhou,zxq9p7,zzav0y,100fwth,100pm4m,1057bom,1057urh,1079qwz,108j9fe,109fwoo,10cvy5y,10dqlv" +
    "w,10e0wqv,10gli63,10gu7sq,10h1ku9,10hns84,10ivd9w,10kanvj,10lpiu8,10m4m0w,10p26g4,10p8q1w,10rwgxp,10" +
    "tabud,10ug12d,10vv70l,10x3fyp,10yhge0,10zv03e,110foku,110koqj,110s4cy,1110qqk,1120h4y,1126lw9,11399s" +
    "u,113e4fg,113kyh0,113vvo1,117ah7o,118a6uc,119i8j7,119jjfe,119lh8d,11a0bjk,11am0ee,11be2fh,11bwfrb,11" +
    "bx5x5,11c1llt,11ck0hc,11cuy6b,11dja62,11ekez3,11f8s3p,11fp7sh,11hjzxr,11htaui,11hx2a7,11j7j4t,11jg5b" +
    "p,11mr291,11nbnsn,11ngidd,11noeib,11o8zc5,11qe5h6,11tmdbt,11ue223,11vmqrv,11w5qnm,11wqc6z,11ym952,11" +
    "yn3v2,11z9vra,1248ryx,125przx,125z2sa,128g5xc,128k7wj,129gdmo,12a8p8w,12c9ayi,12cb23n,12dsjid,12e4ru" +
    "v,12flu22,12gggfm,12h13uf,12h1ndk,12hinfr,12ix1lp,12rcaic,12sabhm,12twvf8,12w2v06,12w613c,12xg8c7,12" +
    "ymfqx,12zcoth,12zq7c1,1302qhz,130h0kc,1318qln,131z9u8,135o3yy,13705tq,139fslz,13bhr91,13bptmy,13cjyv" +
    "8,13d1ax5,13dzx06,13e1ivl,13gzmhb,13hajme,13hhgne,13hu90m,13iibcv,13irsuk,13j25it,13ja39z,13k1cfz,13" +
    "kpr38,13m676y,13mdp3k,13nf4qm,13qpzjh,13qtn58,13ra1qr,13rs0l0,13t4lc0,13t9hum,13tcxuj,13wh0ca,140g2g" +
    "r,140xzr9,142146g,142wa62,1451qnh,1455azn,147g5ps,147g6ac,147lser,14bm5ik,14bq72w,14cjhnb,14cncom,14" +
    "cs4i0,14drayc,14f3uv2,14fdx4g,14fjmdz,14g3hq2,14g9joz,14gc00l,14hp9dw,14i17rz,14i64yv,14ir3yc,14ja33" +
    "m,14jwhxc,14kg1qu,14kyqss,14m0tbg,14mofvq,14moo5s,14nbawv,14rfjew,14ubslr,14ujkbj,14vbt80,14x9woa,14" +
    "xjoqz,151y7ae,152g2fp,152ooah,155fcp8,155jwhx,15682tj,1569adr,156uh4p,1579id9,157n7cx,157ushx,15begm" +
    "5,15cyiuk,15d3di9,15fvtar,15fyp4v,15gbc6h,15il4qm,15iq1o7,15kukwg,15o9rwk,15qdxhq,15qmvf2,15r407i,15" +
    "r5oep,15r7z0o,15x0p73,15xwdo8,15z2p56,162volb,163luko,163wuox,164z7tu,1652zdq,165n6pp,168pzkj,16a1yc" +
    "0,16a394k,16ab747,16b9qc9,16ca7ax,16chzrk,16cku53,16di6gc,16dlv0x,16drh5v,16eul9t,16ezan0,16fs6o0,16" +
    "g4flx,16gou6t,16h8mi0,16hnq9j,16ih40t,16iqx6j,16jbpco,16jxpcx,16kg071,16kyioy,16l5bnk,16lbz33,16lrc9" +
    "q,16ofzsr,16orhud,16ovy92,16q5ol9,16rqysv,16spx66,16uiaoi,16v599x,16v74j3,16vqvcp,16w1imn,16waqbl,16" +
    "wz8nx,16zq1ij,173i51n,175dspe,1765p26,176m1py,176oj6a,176t3j1,1770z2s,177cglm,1797q81,179j8ph,179oio" +
    "u,179zxzm,17a225u,17a57zh,17anb1k,17bzzea,17cdguy,17d1wg1,17e4we5,17ijmwc,17inkh4,17jolp2,17jp687,17" +
    "jug8a,17m0jmy,17mfk5u,17mj1xq,17q87rs,17rks06,17s28ls,17t5ync,17t7z5l,17tg7jn,17x8q4x,17ynkpm,17yqqa" +
    "g,17zmpne,180r83j,1816nhy,182tyl1,183pstu,18495wg,18498qe,186na8s,187df1o,18c0oaw,18f225d,18fqdqx,18" +
    "fyk5t,18g3ins,18g56ji,18g7xd5,18galvu,18gsovh,18hw029,18i670c,18iemxx,18jazz6,18jcvay,18lvfri,18nbpr" +
    "9,18nfvec,18os85a,18pysgb,18qbbn9,18rohrz,18suwls,18t1i6s,18t6g4q,18tnyww,18uehw1,18v90bn,18vevyh,18" +
    "zgaj7,18zmyki,191pnaa,19224xi,194mjfl,1961kso,196y3jh,199zqqw,19a8ua2,19bwecu,19cntus,19doadr,19dsid" +
    "p,19e3je0,19fl50z,19gyyey,19h1dmj,19hdrqx,19hx209,19j42x1,19jn1ej,19jzwni,19kit3t,19l7rxv,19mlbj6,19" +
    "n9zxq,19nh1ip,19o3qzr,19ohxo7,19orxd9,19tfxje,19ukcle,19x75dv,19xbfw1,19yi7jy,19yl0bl,19yp4gr,19zcnq" +
    "2,1a29syz,1a4bi6h,1a4xdb6,1a6v5rw,1a6vud3,1a79ct8,1a7do89,1a8zb46,1a9h1vi,1ac5m3z,1ac6doo,1acci37,1a" +
    "d2y44,1adr186,1af8ozj,1agcd56,1aksd41,1am1yh0,1amvjxx,1ap3k55,1aqnu52,1aqxa9o,1asptax,1atlpiu,1avyf3" +
    "e,1awgcwq,1awhlwt,1ay4byz,1az7k4q,1azk9or,1b26scb,1b3lwp3,1b414xg,1b4n5ud,1b512a0,1b51flb,1b7b9hx,1b" +
    "7u1v9,1b8mkho,1b8xit5,1b9dbg0,1ba2s56,1ba38kx,1bbdi5r,1bdszzv,1bfcpb3,1bffdyp,1bilz05,1bizueg,1bj6ri" +
    "o,1bllu0s,1bluww2,1blxsq6,1bm6sas,1bn4wfm,1bo8255,1boqnom,1bou5ur,1bpdqdx,1bq7ls4,1bqbaq3,1bqr974,1b" +
    "rxt60,1bsuzh0,1bsvghb,1bt0dl7,1bt6xmw,1bu2zki,1bum8wy,1bun1ur,1bv8q2p,1bwgn1o,1bzbwp1,1bzfs2p,1c0hwg" +
    "j,1c0y83g,1c0ysmq,1c1r0fc,1c1ti1w,1c1vt9w,1c21syf,1c23xhi,1c28q1a,1c2bvj9,1c2qu0m,1c37ura,1c3qu2w,1c" +
    "42u48,1c63cg6,1c67kfo,1c6dz9t,1c8xlg2,1cbxkpi,1cd2d8h,1cdgjx3,1cdtb8k,1ce9xml,1cer8xq,1cerz26,1chjlb" +
    "r,1chw68p,1cid8kk,1cj17y4,1ck4m84,1ckd0jx,1ckh677,1cmxqp3,1cnixhl,1co14d4,1co9ahc,1coi3se,1cosg02,1c" +
    "pw20w,1cqmq8n,1cqwdme,1cqyf3o,1crpfo8,1cs6pou,1ctt79p,1cuicc7,1cuz5rl,1cx7pph,1d0qui6,1d3abgx,1d5rdy" +
    "h,1d7hixz,1d7zf4l,1d88ixd,1d8zzpe,1d90dln,1d9ez50,1d9xp2w,1dbhvzt,1dbm2as,1dciul3,1dcvf43,1dfg40i,1d" +
    "fhc8g,1dgf99f,1dgoufu,1dh2yzj,1diripb,1dm045o,1dmvej4,1dnz2ht,1dpxmpz,1dq4535,1dr3qhj,1dth1w0,1dtnff" +
    "4,1dtugss,1durtzw,1dvzpun,1dxgdet,1dy3y7z,1e0cb56,1e0xph4,1e19pr2,1e2d8q2,1e2kzpl,1e4n55r,1e5rozp,1e" +
    "5t522,1e919c4,1e9ey9u,1e9vyne,1ea205s,1ea3nlo,1ebb0u5,1ebbaj4,1ebx1p5,1ec9g9v,1ecio5p,1ef03iw,1efb3a" +
    "3,1efdg80,1eg8rcn,1eh9ap4,1ehacdh,1ehdpr4,1ehgwaf,1ehkmbh,1ei82yz,1ej35ts,1ej6yrh,1ejcu3x,1ekaeup,1e" +
    "m5tvs,1emz3cn,1en5dmj,1eo4whw,1eoimh4,1eok90j,1eoq2y4,1eoy9nr,1ep76d6,1epms33,1eruuik,1es4x1w,1essak" +
    "j,1ete5l4,1euc9y7,1euogt3,1evvrm2,1ewal7q,1ewcmbh,1ey925s,1eyxqzm,1ezaao1,1f012x5,1f1tx3i,1f2lqv8,1f" +
    "5iq07,1f5osc8,1f5vtva,1f5yeet,1fc44g7,1fcd8bh,1fd5l1h,1fen865,1fguv5w,1fip8gm,1fj4fn5,1fjiwa6,1fkgzl" +
    "z,1fl4jk4,1flkr3h,1flwuh1,1fm6hqv,1fm7qoq,1fmm11h,1fmnvza,1fmxhh1,1fnf9jz,1fqk9hm,1frdtrz,1frhyoe,1f" +
    "sf4g6,1ft4vcn,1fu6bkq,1funkat,1funp7w,1fv7b5z,1fxs083,1fzmynh,1fzp98l,1g059w2,1g0agkv,1g2l8vu,1g32ut" +
    "3,1g4e1ve,1g4ltq9,1g4mtkj,1g51dcy,1g5e1ma,1g5pjgj,1g6insh,1g775k9,1g7zry3,1g9gt9y,1ga2v9y,1gb5hzf,1g" +
    "drj02,1ge7rmm,1gih02y,1gj9d59,1gmhbis,1gmvm4g,1gqci61,1grg1en,1gs3aug,1gtm63i,1guiqlk,1h2bw81,1h3a13" +
    "n,1h3hmx0,1h50wbl,1h5kyk5,1h5la3l,1h5xreg,1h62uo2,1h7fcep,1h9nr4q,1hbq0ih,1hgjnci,1hgk6b0,1hje9ba,1h" +
    "jjjn0,1hkiik7,1hkogi0,1hmom7r,1hn08fl,1hn5ajn,1hs1vw9,1ht8y2s,1huphvb,1hvz78h,1hx1oec,1hxe23z,1i096g" +
    "f,1i0inhp,1i11jwd,1i2ktdo,1i47j0n,1i6olqu,1i9jovh,1iafygg,1icgfly,1ietse6,1if5vjz,1igxx8y,1ih7cm4,1i" +
    "jgka8,1imu0nj,1indgdb,1iojsf5,1ip6f8p,1ipawvm,1ipvgqj,1iqhihc,1iqnt4s,1iqz7a8,1irybj8,1isgr81,1issvd" +
    "u,1iuvope,1ivcxvu,1ivdkp5,1iw2dbz,1iwyw6q,1ixy850,1iyn75e,1izp8vx,1j03cw0,1j0r7wt,1j0tjff,1j11qpw,1j" +
    "24467,1j2a9xz,1j63qyw,1j6io8b,1j8v0nm,1jb5h6c,1jbd03r,1jc4obt,1jcwzox,1jeehes,1jeuurj,1jf186s,1jhc3s" +
    "2,1jhttb1,1jmaef0,1jmtv4p,1jn403i,1jn7lu3,1jnmvim,1jp1bk9,1jr6evy,1jt5xqu,1jtu9xl,1jxwskf,1jxyfcb,1j" +
    "xzy9q,1k0hhiz,1k1hkqu,1k1jr5h,1k1m66o,1k3e3jj,1k437ub,1k4bhbh,1k56586,1k675i1,1k75amg,1k7aprz,1k9v32" +
    "9,1kd002g,1keadw4,1keazuh,1kej4tu,1kfvioa,1khb6ji,1khelkw,1khff74,1kiwswc,1kkms02,1kl4lvj,1klhgu8,1k" +
    "lt5cv,1km4lj3,1kmfo5f,1kovmux,1kp3uye,1kqz52z,1krait8,1krsqzx,1ktn834,1ktvvka,1ktwkjv,1kv47zq,1kvkmf" +
    "6,1kx22nr,1kxk1j4,1l3pdp2,1l4kvtx,1l5qrau,1l5ruaa,1l7tk36,1l98zoz,1lbzm8q,1lcem0m,1ld97y9,1ldn9v1,1l" +
    "gcdr5,1lh7oy8,1li672l,1lj9inz,1lktp8k,1lku2vv,1ll1b7d,1ll961n,1lm8su6,1lmpe1m,1ln5k22,1lpe13z,1lr3t2" +
    "e,1ls1agn,1ltwg5q,1lu25ue,1lu5f38,1lumx8e,1lvbee3,1lxsp6y,1lxylp5,1lzc83m,1lzoezm,1m0gf0d,1m0z67m,1m" +
    "1b3lk,1m1iw4s,1m2ov2j,1m3l6tz,1m3nwfe,1m4p1jy,1m4t0mn,1m6ga1s,1m9ahmk,1map9a5,1mbi7ta,1mbo856,1mc61r" +
    "g,1mcrlby,1mczj0p,1mdgvd3,1mgwq9t,1mhrvk5,1mj7w2x,1mjqwmy,1mljo04,1mmh037,1mmkexr,1mmp77m,1movalj,1m" +
    "pnv5t,1mqvcma,1mrrobr,1mrz5r5,1msw7tg,1muhshd,1mvsmb1,1mw55ua,1mxyjvt,1myvc5h,1mz3ht9,1n0bp7y,1n0vnc" +
    "o,1n1yg3h,1n33xy4,1n51mdx,1n5dz80,1n5eb25,1n6i36p,1n6ryqw,1n73wy5,1n7x176,1n9bnyf,1n9kkz7,1navpkb,1n" +
    "bo72j,1nbumzw,1nfgwln,1ng24zl,1ng763j,1ninylq,1nkkoh4,1nl1v62,1nmx9hk,1nnvshr,1npk5qs,1nqi1rm,1nr15o" +
    "v,1ns851y,1ntlqyn,1nvd9cu,1nx42e5,1nylyu7,1nzgh5t,1nzpl0w,1nzy9g3,1o1hkc2,1o51aoz,1o6su94,1o6u8gi,1o" +
    "73o34,1o78kdv,1o9fpok,1o9q36p,1o9tpuu,1o9xy1j,1oaudmb,1obmdg9,1ocgrcv,1ocmjno,1odyp8t,1ofmiui,1oggsf" +
    "3,1ohr8ws,1oidhdq,1oj66t6,1ol89j3,1olyzk6,1omzuco,1onyyq2,1oo1iqf,1opbf2g,1oskcb6,1ot5gkl,1ot9b7r,1o" +
    "uo1ii,1oxrumj,1oxykf1,1ozd357,1ozkru8,1p1hzdg,1p383fs,1p3dh9l,1p3wapk,1p41iez,1p47qrv,1p6f4xd,1p8azn" +
    "0,1pats5c,1pca5b4,1pdhcbb,1pdwy9k,1pe0wpn,1pet6qx,1ph0pqa,1pi5cae,1pi6z2d,1pl69cj,1plrpgc,1pmnt10,1p" +
    "ns0zf,1poe5ql,1pojs1t,1poz8wf,1przzmd,1ptx7hb,1pu5nen,1pvd228,1pvoeg0,1py7w2k,1pyj1xx,1pz35rj,1pzqm5" +
    "s,1q0uzg9,1q2hzu4,1q4t7kr,1q5am3h,1q5l5pr,1q5n4aj,1q5rbvw,1q5uudb,1q7ep95,1q7jx1j,1q7q6uy,1qaab6c,1q" +
    "b896k,1qbn2s8,1qbv7b2,1qbxz12,1qckgwi,1qdtegn,1qfeixd,1qfhw4l,1qgal93,1qh9u48,1qiwoon,1qizf6h,1qjt5h" +
    "5,1qkcxz0,1qkqs1s,1qlut62,1qmh6pu,1qneeyi,1qnh7nc,1qpbaa2,1qrmgsy,1qryf3c,1qui1co,1qw0lpk,1qwkyj8,1q" +
    "wlghw,1qxf5gt,1qxt55b,1r0p1s4,1r1a1q9,1r2kizu,1r31kjf,1r38gxo,1r3w8hj,1r4kv14,1r5pbdt,1r710lm,1r7abu" +
    "y,1r7hi62,1r7ye78,1r8db7m,1r90noy,1r9ajen,1rclpq8,1rdyyrz,1rftlqp,1rfuyac,1rg46x6,1rg6y33,1rgdd01,1r" +
    "jepxg,1rjvcqj,1rkr832,1rpern6,1rq0kz7,1rvdjo1,1rwkx46,1rwpnir,1ry0fva,1rznty8,1rzts1z,1rzu71q,1s0amc" +
    "1,1s1l5sd,1s3gk03,1s55k6d,1s5ins0,1s5zp9h,1s6t1be,1s73wib,1s8qkev,1s93sej,1s9rpq5,1sa4z7u,1saldvk,1s" +
    "ap9n4,1sbp3t0,1sctu9a,1scu568,1sd8nuy,1sf10y3,1sfbyjd,1sgpltv,1shb7fm,1shfv6k,1sho46g,1si2rwk,1sjtef" +
    "o,1sk2lp2,1skiq9h,1sl5fm5,1slejl7,1smgesv,1sn4yhz,1sohks8,1spsfmo,1sqaofc,1ssytda,1st4ofb,1suhbew,1s" +
    "x1o6q,1sym2y1,1t0flvo,1t0y38r,1t16inq,1t1djj5,1t2fq03,1t5we46,1t6qgxf,1t78e0i,1t8ewz9,1t8nias,1t8z3o" +
    "5,1t9ixex,1t9m3he,1ta6mgc,1tafhfg,1tb0s6b,1tc15yf,1tdagj7,1textoz,1ti3gda,1ticmq5,1tjcw54,1tn6kr6,1t" +
    "n7cor,1tq7ti3,1tu5z23,1tufajh,1tvi10e,1tz1yt8,1tz84vi,1u1mlg2,1u1rgl6,1u1tq9q,1u2d83l,1u3o1j7,1u3u75" +
    "y,1u4ewbk,1u7t3ah,1u8yfmv,1ua3ae7,1uamrnq,1ubx3as,1uc50yp,1ucb6xz,1ue079h,1ue4xea,1ugjkgf,1ugqu1g,1u" +
    "gx7vm,1uk66lo,1ukwk6w,1um1aud,1unhhez,1unpnhh,1uo38lv,1uo39mo,1uojw66,1up9sfr,1upav4s,1upztz4,1uqtxw" +
    "b,1us2r0y,1us6vsa,1usdmjh,1ut0rw5,1utdmtp,1utq6qn,1uu2l8j,1uuyfgq,1uv7cgg,1uvga7f,1uwoe0g,1uxjbjd,1u" +
    "yt2a1,1uz2haw,1uzb7q3,1uzl1ad,1v0kh70,1v0melo,1v1aogp,1v54z49,1v5qjnn,1v68j6m,1v6tpm2,1v7ouvf,1v8jrr" +
    "8,1vazung,1ve5xet,1vgdclh,1vgpy4m,1vho7iy,1vhogke,1vjizeh,1vjnr2u,1vkyaxg,1vlv0ot,1vmi37h,1vmp5n9,1v" +
    "n9f0m,1vna24u,1vnge50,1vnwfzg,1vq53gp,1vsi5lq,1vsmaal,1vtj12o,1vuizgt,1vvk1pz,1vw8btk,1vwctdk,1vxdty" +
    "q,1vzmrmd,1w2zypt,1w6717e,1w81v7d,1w91gey,1w9mqsw,1w9qjoo,1was3i6,1wb9mrb,1wbon5c,1wc03gu,1wc8spj,1w" +
    "cnkat,1wf7wyq,1wfbkbi,1wfcr85,1wfec1m,1wflmkl,1wg65c5,1wgl4o8,1whmztj,1wkiy0i,1wm1fwi,1wmbbh7,1wn755" +
    "b,1wn7ens,1wp6mho,1wr1hk5,1ws66ce,1wsn4b6,1wtyttg,1wv4dsy,1ww4dvv,1ww7un2,1wx0ol8,1wxgiy2,1wy1x8u,1w" +
    "y5dny,1wyl81y,1x1xop1,1x29iou,1x2h5os,1x2znea,1x59e6w,1x69znc,1x8371y,1x8nb9w,1x9df31,1xb6vds,1xeqgr" +
    "e,1xexyeh,1xf8u5z,1xhqzlb,1xi16se,1xiituf,1xkpwlz,1xmugeg,1xp3wun,1xqaj8r,1xrl1na,1xtyec4,1xv168b,1x" +
    "vs83u,1xvuo1r,1xyquhy,1y029s8,1y0avot,1y0cfe4,1y2ldik,1y49hmd,1y4a8is,1y58s1f,1y5tp8i,1y5wbf5,1y6mdx" +
    "s,1y9845e,1yah7fk,1yaiqd1,1yalg1d,1ybg6ao,1ybmwlq,1ydk33r,1ye8gk4,1yed65g,1ygj3as,1yh3zf1,1yh535c,1y" +
    "j76eb,1ykvepu,1ylp74q,1yltx7h,1ym24ea,1ymin0o,1yoiqmk,1yolusf,1yowr3a,1yr62qp,1yr9vk0,1yrf5v0,1ysb88" +
    "1,1ytjow2,1yu091d,1yu5ebl,1yu87u7,1yzh05i";
  const BLOCK = new Set(BLOCK_HASHES.split(",").map((s) => parseInt(s, 36)));
  const BLOCK_MIN = 3, BLOCK_MAX = 18;
  function fnv(str) {
    let h = 0x811c9dc5;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
    return h;
  }
  // The title check: each whole word, letters only (not every substring, which would refuse "class")
  function titleBlocked(title) {
    return title.split(/\s+/).map((w) => w.toUpperCase().replace(/[^A-Z]/g, ""))
      .some((w) => w.length >= BLOCK_MIN && w.length <= BLOCK_MAX && BLOCK.has(fnv(w)));
  }

  // ---------- Levels, sizes, limits ----------
  const ALL8 = [[0,1],[1,0],[1,1],[-1,1],[0,-1],[-1,0],[-1,-1],[1,-1]];
  const LEVELS = {
    easy:   { label: "Easy",   dirs: [[0,1],[1,0]],              types: ["H","V"],     note: "Words run left to right and top to bottom only." },
    medium: { label: "Medium", dirs: [[0,1],[1,0],[1,1],[-1,1]], types: ["H","V","D"], note: "Adds diagonals that run left to right (down or up)." },
    hard:   { label: "Hard",   dirs: ALL8,                       types: ["H","V","D"], note: "Words run in all eight directions, including backward." }
  };
  // ---------- Finished results (shared/results.js) ----------
  // A run is a puzzle with every word found (foundWord → finish(false)). Give up, Start puzzle
  // over a board in progress and a topic or term change record nothing, and a board restored
  // already finished only shows its count. Counts are split by difficulty only (setting keys are
  // the LEVELS keys and never change); no best, no attempts. Any hint makes it "with hints".
  const results = window.APPSYCH_RESULTS ? window.APPSYCH_RESULTS.create({
    settings: Object.keys(LEVELS).map((k) => ({ key: k, label: LEVELS[k].label })),
    count: { label: "Puzzles solved" },
    empty: "Finish a puzzle to see your results here."
  }) : null;
  // The count line for a finished board restored (same wording as results.js's line), or null
  function countLine(level) {
    const c = results && results.available && results.count(level);
    return c ? "Puzzles solved (" + LEVELS[level].label + "): " + c.n + (c.hints ? " (" + c.hints + " with hints)" : "") : null;
  }

  // Presets: a term fits a board when it's no longer than the long side, so with AP's bank Small
  // uses about 64% of the terms, Regular 87% and Large 94%. Custom covers the rest (sides 10 to 45;
  // the 60-term limit needs 1,200 squares, e.g. 40×30).
  const PRESETS = [
    { id: "small",  label: "Small",  w: 17, h: 17, def: 8 },
    { id: "regular", label: "Regular", w: 22, h: 22, def: 10 },
    { id: "large",  label: "Large",  w: 26, h: 26, def: 16 }
  ];
  const SIDE_MIN = 10, SIDE_MAX = 45, RATIO = 1.5, COUNT_MIN = 3, COUNT_CAP = 60, TITLE_MAX = 60;
  const maxTerms = (w, h) => Math.min(COUNT_CAP, Math.floor(w * h / 20));
  // Part of the link format: links leave out options at these values, so changing one changes
  // what older links deal. The size is Regular's.
  const DEFAULTS = { level: "medium", w: 22, h: 22, count: 10, hints: true, match: true, title: "" };
  const SETUP_VERSION = 2;  // format of the saved "word-search.setup"
  const COLORS = 10;
  const dirType = ([dr, dc]) => (dr === 0 ? "H" : dc === 0 ? "V" : "D");
  const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const LINE_DIRS = [[0,1],[1,0],[1,1],[-1,1]];

  // ?dev settings (the Developer tools card); these values are the activity's own
  const PV = { big: "auto", minFont: 14, darkHl: "pastel", sizes: DEV ? "on" : "off", dirs: "off", longClues: "off", sheet: "off" };
  const BELOW_FROM = 25;   // PV.big "below25" only: boards this wide put the clues under the board

  // ---------- Helpers ----------
  const clean = (t) => t.toUpperCase().replace(/[^A-Z]/g, "");
  const same = (a, b) => !!(a && b && a.r === b.r && a.c === b.c);
  const key = (p) => p.r + "," + p.c;
  const rev = (s) => s.split("").reverse().join("");
  const clashes = (a, b) => a.includes(b) || b.includes(a) || a.includes(rev(b)) || b.includes(rev(a));
  const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const byId = (a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const say = (msg) => UI.announce(msg);
  const plural = (n, one, many) => n + " " + (n === 1 ? one : many);
  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  // Seeded random numbers: every draw that shapes a board comes from the board code (placement,
  // filler, clue order, the ?dev overlap test), or a code would deal different boards. Hint-box
  // padding isn't part of the board and uses Math.random (the box itself is saved).
  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function shuffleR(arr, rnd) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  // Board codes: random, or from ?seed= so a test run repeats
  const SEED = /^\d+$/.test(Q.get("seed") || "") ? Number(Q.get("seed")) : null;
  const codeRnd = SEED !== null ? mulberry32(SEED) : Math.random;
  const newCode = () => 100000 + Math.floor(codeRnd() * 900000);

  // Each word's clue is its term's clue field.
  // A term with no clue yet (possible only in a chosen list from a course that isn't offered) shows
  // its definition instead, with the term (and its aliases) hidden if the definition contains it.
  function maskDefinition(t) {
    let def = t.definition;
    [t.term].concat(t.aliases || []).filter((n) => n && n.length > 2)
      .sort((a, b) => b.length - a.length)
      // also hide the plural ("neurons" for Neuron)
      .forEach((name) => { def = def.replace(new RegExp("\\b" + escapeRe(name) + "(s|es)?\\b", "gi"), "_____"); });
    return def;
  }
  // Playable terms: at least 3 letters once spaces and punctuation are removed, and no digits
  // (e.g. "NREM Stage 1" is skipped, since "NREMSTAGE" would be ambiguous)
  const TERMS = BANK
    .filter((t) => !/[0-9]/.test(t.term) && clean(t.term).length >= 3)
    .map((t) => ({ id: t.id, term: t.term, w: clean(t.term), aliases: t.aliases || [], searchNames: t.searchNames || [], definition: t.definition, clue: (t.clue || "").trim() || maskDefinition(t) }));
  const fitsBoard = (t, w, h) => t.w.length <= Math.max(w, h);
  const TERM_BY_ID = new Map(TERMS.map((t) => [t.id, t]));
  const listTerms = (ids) => ids.map((id) => TERM_BY_ID.get(id)).filter(Boolean);
  const longestOf = (terms) => terms.reduce((m, t) => Math.max(m, t.w.length), 0);
  // A term list takes only terms that fit the biggest board (the longest name has 47 letters)
  const listable = (id) => TERM_BY_ID.has(id) && TERM_BY_ID.get(id).w.length <= SIDE_MAX;

  // ---------- Setup: defaults, the address, the saved setup ----------
  const sizeOk = (w, h) => w >= SIDE_MIN && h >= SIDE_MIN && w <= SIDE_MAX && h <= SIDE_MAX && Math.max(w, h) <= RATIO * Math.min(w, h);
  const presetFor = (w, h) => { const p = PRESETS.find((x) => x.w === w && x.h === h); return p ? p.id : "custom"; };
  const cleanTitle = (t) => String(t).replace(/[\u0000-\u001F\u007F]/g, " ").trim().replace(/\s+/g, " ").slice(0, TITLE_MAX).trim();
  // Any setup from anywhere, made valid: unknown or out-of-range values fall back to the defaults;
  // a title with a blocked word is dropped without a message
  function normSetup(raw) {
    const s = Object.assign({}, DEFAULTS);
    raw = raw || {};
    if (Object.prototype.hasOwnProperty.call(LEVELS, raw.level)) s.level = raw.level;
    if (Number.isInteger(raw.w) && Number.isInteger(raw.h) && sizeOk(raw.w, raw.h)) { s.w = raw.w; s.h = raw.h; }
    s.preset = presetFor(s.w, s.h);
    s.count = clamp(Number.isInteger(raw.count) ? raw.count : s.count, COUNT_MIN, maxTerms(s.w, s.h));
    s.hints = raw.hints !== false;
    s.match = raw.match !== false;
    const t = typeof raw.title === "string" ? cleanTitle(raw.title) : "";
    s.title = t && !titleBlocked(t) ? t : "";
    // A term list: playable ids only (any course), once each, sorted; none left means topics
    const ids = Array.isArray(raw.terms) ? Array.from(new Set(raw.terms.filter(listable))).sort() : [];
    s.terms = ids.length ? ids : null;
    return s;
  }
  const SETUP_KEYS = ["level", "size", "count", "hints", "match", "title", "board", "terms"];
  const FROM_LINK = SETUP_KEYS.some((k) => Q.has(k));
  function readSetup() {
    if (FROM_LINK) {
      const raw = { level: Q.get("level"), hints: Q.get("hints") !== "off", match: Q.get("match") !== "off", title: Q.get("title") || "" };
      const m = /^(\d{1,2})x(\d{1,2})$/i.exec(Q.get("size") || "");
      if (m) { raw.w = Number(m[1]); raw.h = Number(m[2]); }
      if (/^\d{1,3}$/.test(Q.get("count") || "")) raw.count = Number(Q.get("count"));
      if (Q.get("terms")) raw.terms = Q.get("terms").split(",").map((x) => x.trim()).filter(Boolean);
      return normSetup(raw);
    }
    const saved = UI.store.get("word-search.setup", null);
    if (saved && saved.version === SETUP_VERSION) return normSetup(saved);
    return normSetup(window.innerWidth < PHONE_W && !defaultInProgress() ? { w: PRESETS[0].w, h: PRESETS[0].h, count: PRESETS[0].def } : null);
  }
  // A phone's first puzzle is Small (Regular's squares are about 12px there). DEFAULTS stays the
  // same on every screen, because it's what a link without a size means; so Small is written to the
  // address like any other choice. A default-size puzzle already in progress on this phone is kept:
  // Small would drop it (restore: another setup).
  const PHONE_W = 600;
  function defaultInProgress() {
    const all = UI.store.get("word-search.boards", null), x = all && all.slots && all.slots[UI.course.get()], y = x && x.setup;
    return !!y && x.status === "playing" && Array.isArray(x.found) && Array.isArray(x.words) &&
      (x.found.length > 0 || x.words.some((w) => w && (w.hint || w.box))) &&
      y.w === DEFAULTS.w && y.h === DEFAULTS.h && y.count === DEFAULTS.count && y.level === DEFAULTS.level && !y.title && !y.terms;
  }
  function saveSetup() {
    UI.store.set("word-search.setup", { version: SETUP_VERSION, level: setup.level, w: setup.w, h: setup.h,
      count: setup.count, hints: setup.hints, match: setup.match, title: setup.title });
  }
  const LINK_BOARD = /^([1-9]\d{5})(?:-(\d{1,3}))?$/.exec(Q.get("board") || "");
  const LINK_CODE = LINK_BOARD ? Number(LINK_BOARD[1]) : null;
  const LINK_VERSION = LINK_BOARD && LINK_BOARD[2] ? Math.max(1, Number(LINK_BOARD[2])) : 1;

  // ---------- State ----------
  let setup = readSetup();
  let board = null;        // the puzzle on screen
  let draft = null;        // the setup dialog's choices until Start puzzle
  let setupOpen = false, startPressed = false, applyingFromSetup = false;
  let cellEls = [], pending = null, cursor = { r: 0, c: 0 }, drag = null, lastDeal = null;

  // ---------- Topic picker ----------
  // Inside the setup dialog, confirmChange only records the new topics (proceed and the preview);
  // they apply on Start puzzle. Outside it, the picker asks before new topics clear progress.
  const picker = PICKER.create({
    items: TERMS,
    noun: ["term", "terms"],
    intro: "Terms are drawn from the topics you check.",
    useSaved: LINK_CODE === null,   // a shared board means the link's topics (none: All topics)
    // New topics, or a course change: that course's saved board if it fits, else a new one. With a
    // term list the topics don't shape the board, so a course change keeps it.
    onChange: () => {
      if (applyingFromSetup) return;
      if (setup.terms) renderSummary();
      else if (!loadBoard(null)) newBoard();
    },
    confirmChange: (proceed, preview) => {
      if (setupOpen) { draft.topics = { proceed, preview }; renderSetup(); return; }
      if (!hasProgress()) { proceed(); return; }
      UI.confirm({ title: "Change topics?", text: lostText(), ok: "Change topics",
        onAnswer: (yes) => { if (yes) proceed(); } });
    }
  });
  // The terms a setup draws from: its list, or the topics (preview: topics picked in the setup
  // dialog and not yet applied)
  const topicsPool = (preview) => (preview ? preview.pool : picker.pool());
  const poolFor = (s, preview) => (s.terms ? listTerms(s.terms) : topicsPool(preview));
  const sourceLabel = (s, preview) => (s.terms ? plural(s.terms.length, "chosen term", "chosen terms")
    : preview ? preview.label : picker.label());

  // ---------- Term picker ----------
  const termPicker = TERM_PICKER ? TERM_PICKER.create({
    min: COUNT_MIN,
    note: (n) => (n > COUNT_CAP ? "A puzzle uses up to " + COUNT_CAP + ", so each puzzle draws from your list." : ""),
    tag: (t) => ({ text: String(t.w.length), label: plural(t.w.length, "letter", "letters") })
  }) : null;

  // ---------- Building a board ----------
  // Every place the word fits, scored: random, plus a bonus for the direction type used least
  // (mixes across, down and diagonal) and for crossing other words. Every spot is listed before scoring, so the few left on
  // a dense board aren't missed.
  function placements(grid, w, dirs, typeCount, types, rnd, rows, cols) {
    const n = w.length, out = [];
    const least = Math.min.apply(null, types.map((t) => typeCount[t]));
    for (const [dr, dc] of dirs) {
      const type = dirType([dr, dc]);
      const bonus = typeCount[type] === least ? 3 : 0;
      const rMin = dr < 0 ? n - 1 : 0, rMax = dr > 0 ? rows - n : rows - 1;
      const cMin = dc < 0 ? n - 1 : 0, cMax = dc > 0 ? cols - n : cols - 1;
      if (rMin > rMax || cMin > cMax) continue;
      for (let r = rMin; r <= rMax; r++) {
        for (let c = cMin; c <= cMax; c++) {
          let ov = 0, ok = true;
          for (let i = 0; i < n; i++) {
            const ch = grid[r + dr * i][c + dc * i];
            if (ch) { if (ch !== w[i]) { ok = false; break; } ov++; }
          }
          if (!ok || ov === n) continue;
          out.push({ r, c, dr, dc, type, score: rnd() + bonus + 0.5 * Math.min(ov, 2) });
        }
      }
    }
    return out.sort((a, b) => b.score - a.score);
  }

  // Would this placement spell a blocked word out of letters from two or more terms? (Filler
  // letters can be rerolled later; term letters can't, so it's checked as each word goes in, on
  // the BLOCK_TRIES best-scored spots.) Without it, boards of 40 or more terms would always spell one.
  function createsBlocked(grid, placed, w, pl, rows, cols) {
    const newKeys = new Set(), old = [];
    for (let i = 0; i < w.length; i++) {
      const r = pl.r + pl.dr * i, c = pl.c + pl.dc * i;
      old.push(grid[r][c]); grid[r][c] = w[i]; newKeys.add(r + "," + c);
    }
    const inside = (p) => p.r >= 0 && p.c >= 0 && p.r < rows && p.c < cols;
    const inOneTerm = (seg) => seg.every((p) => newKeys.has(key(p))) || placed.some((x) => seg.every((p) => x.keys.has(key(p))));
    let bad = false;
    outer:
    for (let i = 0; i < w.length; i++) {
      const p = { r: pl.r + pl.dr * i, c: pl.c + pl.dc * i };
      for (const [dr, dc] of LINE_DIRS) {
        let q = { r: p.r, c: p.c };
        while (inside({ r: q.r - dr, c: q.c - dc }) && grid[q.r - dr][q.c - dc]) q = { r: q.r - dr, c: q.c - dc };
        const run = [];
        for (let rr = q.r, cc = q.c; inside({ r: rr, c: cc }) && grid[rr][cc]; rr += dr, cc += dc) run.push({ r: rr, c: cc });
        if (run.length < BLOCK_MIN) continue;
        const at = run.findIndex((x) => x.r === p.r && x.c === p.c);
        for (let a = Math.max(0, at - BLOCK_MAX + 1); a <= at; a++) {
          for (let z = Math.max(at, a + BLOCK_MIN - 1); z < run.length && z - a < BLOCK_MAX; z++) {
            const seg = run.slice(a, z + 1), str = seg.map((x) => grid[x.r][x.c]).join("");
            if ((BLOCK.has(fnv(str)) || BLOCK.has(fnv(rev(str)))) && !inOneTerm(seg)) { bad = true; break outer; }
          }
        }
      }
    }
    for (let i = 0; i < w.length; i++) grid[pl.r + pl.dr * i][pl.c + pl.dc * i] = old[i];
    return bad;
  }
  const BLOCK_TRIES = 40;   // best-scored placements checked before a word is skipped

  function gridLines(rows, cols) {
    const out = [];
    LINE_DIRS.forEach(([dr, dc]) => {
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const pr = r - dr, pc = c - dc;
        if (pr >= 0 && pr < rows && pc >= 0 && pc < cols) continue;   // not a line start
        const line = [];
        for (let rr = r, cc = c; rr >= 0 && rr < rows && cc >= 0 && cc < cols; rr += dr, cc += dc) line.push({ r: rr, c: cc });
        if (line.length >= BLOCK_MIN) out.push(line);
      }
    });
    return out;
  }
  // Every run of cells (any of 8 directions) whose letters hash to a blocked word
  function scanBlocked(L, lines) {
    const hits = [];
    lines.forEach((line) => {
      [line, line.slice().reverse()].forEach((seq) => {
        for (let i = 0; i < seq.length; i++) {
          let h = 0x811c9dc5;
          for (let j = i; j < seq.length && j - i < BLOCK_MAX; j++) {
            h ^= L[seq[j].r][seq[j].c].charCodeAt(0);
            h = Math.imul(h, 0x01000193) >>> 0;
            if (j - i + 1 >= BLOCK_MIN && BLOCK.has(h)) hits.push(seq.slice(i, j + 1));
          }
        }
      });
    });
    return hits;
  }
  // Fill empty cells with random letters, then reroll filler letters until no blocked word remains.
  // A match lying entirely inside one real term is allowed (e.g. inside "Meta-Analysis").
  // Returns null if a blocked word is made only of term letters across different terms.
  let fillFails = [];   // ?dev readout: lengths of blocked words made only of term letters
  function fillAndFilter(grid, words, rnd, rows, cols) {
    const L = grid.map((row) => row.map((ch) => ch || LETTERS[Math.floor(rnd() * 26)]));
    const lines = gridLines(rows, cols);
    const isFiller = (p) => !grid[p.r][p.c];
    const insideOneTerm = (cells) => words.some((w) => cells.every((p) => w.keys.has(key(p))));
    let rerolls = 0;
    for (let pass = 0; pass < 300; pass++) {
      const bad = scanBlocked(L, lines).filter((cells) => cells.some(isFiller) || !insideOneTerm(cells));
      if (!bad.length) return { letters: L, rerolls };
      for (const cells of bad) {
        const filler = cells.filter(isFiller);
        if (!filler.length) { fillFails.push(cells.length); return null; }
        filler.forEach((p) => { L[p.r][p.c] = LETTERS[Math.floor(rnd() * 26)]; rerolls++; });
      }
    }
    return null;
  }

  // A word's color is set at the deal: each clue, in order, gets the least-used color that no
  // earlier word crossing or touching it has, so neighbors never share a color.
  function assignColors(words, rows, cols) {
    const owner = Array.from({ length: rows }, () => Array.from({ length: cols }, () => []));
    words.forEach((w, i) => w.cells.forEach((p) => owner[p.r][p.c].push(i)));
    const used = Array(COLORS + 1).fill(0);
    words.forEach((w, i) => {
      const near = new Set();
      w.cells.forEach((p) => {
        for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
          const r = p.r + dr, c = p.c + dc;
          if (r < 0 || c < 0 || r >= rows || c >= cols) continue;
          owner[r][c].forEach((j) => { if (j < i) near.add(words[j].color); });
        }
      });
      let pick = 0;
      for (let k = 0; k < COLORS; k++) {
        const col = (i + k) % COLORS + 1;
        if (near.has(col)) continue;
        if (!pick || used[col] < used[pick]) pick = col;
      }
      w.color = pick || (i % COLORS + 1);
      used[w.color]++;
    });
  }

  const wordEntry = (t, cells, dr, dc, seed) => ({ id: t.id, term: t.term, w: t.w, clue: t.clue, cells,
    keys: new Set(cells.map(key)), dir: [dr, dc], type: dirType([dr, dc]), seed: !!seed });

  // ?dev overlap test: k words (3 or 4) crossing at the center cell, one per line through it.
  // Drawn from every playable term (the topics are ignored).
  function seedOverlap(k, rnd, rows, cols) {
    const mr = Math.floor(rows / 2), mc = Math.floor(cols / 2);
    const terms = TERMS.filter((t) => t.w.length <= Math.min(rows, cols) - 2).sort(byId);
    for (let t = 0; t < 2000; t++) {
      // k = 3 uses across, down and one diagonal; k = 4 uses all four lines
      const dirs = k === 4 ? shuffleR(LINE_DIRS, rnd) : shuffleR([[0,1],[1,0], LINE_DIRS[2 + Math.floor(rnd() * 2)]], rnd);
      const pick = terms[Math.floor(rnd() * terms.length)].w;
      const ch = pick[Math.floor(rnd() * pick.length)];
      const cands = [];
      for (const x of shuffleR(terms.filter((x) => x.w.includes(ch)), rnd)) {
        if (cands.length >= k) break;
        if (!cands.some((o) => clashes(o.w, x.w))) cands.push(x);
      }
      if (cands.length < k) continue;
      const grid = Array.from({ length: rows }, () => Array(cols).fill(null));
      const placed = [], typeCount = { H: 0, V: 0, D: 0 };
      for (let i = 0; i < k; i++) {
        const w = cands[i].w, spots = [];
        for (let j = 0; j < w.length; j++) if (w[j] === ch) spots.push(j);
        const j = spots[Math.floor(rnd() * spots.length)];
        const [dr, dc] = dirs[i], r0 = mr - dr * j, c0 = mc - dc * j;
        const cells = [];
        for (let n = 0; n < w.length; n++) cells.push({ r: r0 + dr * n, c: c0 + dc * n });
        if (cells.some((p) => p.r < 0 || p.c < 0 || p.r >= rows || p.c >= cols || (grid[p.r][p.c] && grid[p.r][p.c] !== w[cells.indexOf(p)]))) break;
        cells.forEach((p, n) => { grid[p.r][p.c] = w[n]; });
        typeCount[dirType([dr, dc])]++;
        placed.push(wordEntry(cands[i], cells, dr, dc, true));
      }
      if (placed.length === k) return { grid, placed, typeCount };
    }
    return null;
  }

  // One board from a setup, a pool of terms and a board code. seedK (?dev) starts from the
  // overlap test. keepAll (class set versions): the pool is one board's own terms, so the cap on
  // terms that can only run across is off. Returns { empty: true, fit } when fewer than COUNT_MIN
  // terms fit.
  function generate(s, pool, code, seedK, keepAll) {
    const t0 = performance.now();
    fillFails = [];
    const rnd = mulberry32(code);
    const rows = s.h, cols = s.w, lvl = LEVELS[s.level];
    // Sorted by id before any draw, so terms added elsewhere in the bank don't change the board
    const fitting = pool.filter((t) => fitsBoard(t, cols, rows)).slice().sort(byId);
    const target = Math.min(s.count, maxTerms(cols, rows), seedK ? Infinity : fitting.length);
    if (fitting.length < COUNT_MIN && !seedK) return { empty: true, fit: fitting.length, code, rows, cols };
    let best = null, attempts = 0;
    for (let attempt = 0; attempt < 12; attempt++) {
      attempts++;
      const seeded = seedK ? seedOverlap(seedK, rnd, rows, cols) : null;
      const order = shuffleR(fitting, rnd);
      // Terms longer than the short side can only run across, so a puzzle takes at most a third of
      // them (half on Easy); otherwise wide boards end up almost all across
      const short = Math.min(rows, cols), longCap = keepAll ? target : Math.ceil(target / lvl.types.length);
      const longOnly = (t) => t.w.length > short;
      const grid = seeded ? seeded.grid : Array.from({ length: rows }, () => Array(cols).fill(null));
      const placed = seeded ? seeded.placed : [], typeCount = seeded ? seeded.typeCount : { H: 0, V: 0, D: 0 };
      const picks = [], rest = [];
      let longPicked = 0;
      for (const t of order) {
        const ok = placed.length + picks.length < target && !placed.concat(picks).some((p) => clashes(p.w, t.w)) &&
          !(longOnly(t) && longPicked >= longCap);
        if (ok) { picks.push(t); if (longOnly(t)) longPicked++; } else rest.push(t);
      }
      // Longest first places more reliably, but terms that can only run across go after the rest:
      // placed first, they fill the rows that long down and diagonal words need to cross
      picks.sort((a, b) => (longOnly(a) - longOnly(b)) || (b.w.length - a.w.length));
      let longPlaced = 0;
      for (const t of picks.concat(rest)) {                    // the rest stand in for any that don't fit
        if (placed.length >= target) break;
        if (placed.some((p) => clashes(p.w, t.w))) continue;
        if (longOnly(t) && longPlaced >= longCap) continue;
        const cands = placements(grid, t.w, lvl.dirs, typeCount, lvl.types, rnd, rows, cols);
        let pl = null;
        for (let k = 0; k < cands.length && k < BLOCK_TRIES && !pl; k++) {
          if (!createsBlocked(grid, placed, t.w, cands[k], rows, cols)) pl = cands[k];
        }
        if (!pl) continue;
        const cells = [];
        for (let i = 0; i < t.w.length; i++) {
          const r = pl.r + pl.dr * i, c = pl.c + pl.dc * i;
          grid[r][c] = t.w[i]; cells.push({ r, c });
        }
        typeCount[pl.type]++;
        if (longOnly(t)) longPlaced++;
        placed.push(wordEntry(t, cells, pl.dr, pl.dc));
      }
      const types = lvl.types.filter((ty) => typeCount[ty] > 0).length;
      // Filler letters; a blocked word made only of letters from different terms can't be fixed
      // by rerolling filler, so that layout is dropped and another is tried
      const filled = fillAndFilter(grid, placed, rnd, rows, cols);
      const score = (filled ? 1000 : 0) + placed.length * 10 + types;
      if (!best || score > best.score) best = { grid, placed, typeCount, score, filled };
      if (filled && placed.length === target && (types === lvl.types.length || target < lvl.types.length)) break;
    }
    const filled = best.filled || { letters: best.grid.map((row) => row.map((ch) => ch || LETTERS[Math.floor(rnd() * 26)])), rerolls: -1 };
    const words = shuffleR(best.placed, rnd);                 // the clue order
    assignColors(words, rows, cols);
    // Play state: found; the term hint shown; the hint box ({ r0, r1, c0, c1 }); shown after giving up
    words.forEach((w) => { w.found = false; w.termHint = false; w.box = null; w.revealed = false; });
    return {
      code, version: 1, rows, cols, letters: filled.letters, words, requested: s.count, fit: fitting.length,
      status: "playing", hintsUsed: 0,   // status: "playing", "done" or "gaveup"
      picks: [], asking: null,           // Match the clue: wrong picks, the open question
      found: [],                         // term ids in the order found (cellColor's order)
      cellColor: Array.from({ length: rows }, () => Array.from({ length: cols }, () => [])),
      stats: { ms: Math.round(performance.now() - t0), attempts, rerolls: filled.rerolls, types: best.typeCount, fails: fillFails.slice() }
    };
  }

  // ---------- Class set versions ----------
  // Version n of a board: the same terms in the same clue order, with the letters laid out again
  // from a code made from the board's code and n. The board itself is version 1. Part of the link
  // format (?board=<code>-<n>, printed at the foot of each sheet), so changing how the code is made
  // changes what printed codes open. null if no layout holds every term (the sheet then repeats the board, with the board's
  // own code).
  const VERSION_TRIES = 30;
  const codeText = (b) => b.code + (b.version > 1 ? "-" + b.version : "");
  function versionOf(base, n) {
    if (n <= 1) return null;
    const pool = base.words.map((w) => TERM_BY_ID.get(w.id));
    const s = { level: setup.level, w: base.cols, h: base.rows, count: pool.length };
    for (let t = 0; t < VERSION_TRIES; t++) {
      const b = generate(s, pool, 100000 + fnv(base.code + "-" + n + "-" + t) % 900000, null, true);
      if (b.empty || b.words.length < pool.length || b.stats.rerolls < 0) continue;
      const at = new Map(b.words.map((w) => [w.id, w]));
      b.words = base.words.map((w) => at.get(w.id));
      return Object.assign(b, { code: base.code, version: n, requested: base.requested, fit: base.fit });
    }
    return null;
  }

  // ---------- New board ----------
  function newBoard(code, seedK, version) {
    const b = generate(setup, poolFor(setup), code || newCode(), seedK);
    showBoard((version > 1 && !b.empty && versionOf(b, version)) || b, seedK);
    saveBoard();
  }

  // ---------- Saved boards ----------
  // "word-search.boards": { version, slots: { <course id>: board, list: board } }. One board per
  // course for topic boards, so switching courses never loses one; a term list's board has its own
  // slot, since a list skips the course filter and a course change keeps its board. A slot holds
  // the setup and topics it was made from, the board code (and its class set version, if not 1), the letters, each word's start,
  // direction, color and hints in clue order, the found term ids in the order found, the status,
  // and with Match the clue: which words were asked about, the wrong picks and the question open now. Each word's cells are rebuilt from its term, so a reworded clue shows its new
  // text and a respelled term no longer matches its letters (the save is dropped). Saved on every
  // deal, find, hint and ending; not for empty deals. Anything new that changes the board's play
  // state must call saveBoard() too.
  const BOARDS_KEY = "word-search.boards", BOARDS_VERSION = 1;
  const DIR_KEYS = ALL8.map((d) => d.join(","));
  const slotFor = (s) => (s.terms ? "list" : UI.course.get());
  // Match the clue isn't in the signature: turning it on or off leaves the board as it is. A choice
  // added here must be left out at its default, or every puzzle in progress is dropped.
  const setupSig = (s) => ({ level: s.level, w: s.w, h: s.h, count: s.count, hints: s.hints, title: s.title,
    terms: s.terms ? s.terms.join(",") : "" });
  function topicsSig() {
    const t = picker.topics();
    return { view: t.view, ids: t.ids.slice().sort(), unitExam: picker.unitExam() };
  }
  const sameJSON = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  function readSlots() {
    const all = UI.store.get(BOARDS_KEY, null);
    return all && all.version === BOARDS_VERSION && all.slots && typeof all.slots === "object" ? all.slots : {};
  }
  function saveBoard() {
    if (!board) return;
    const slots = readSlots();   // read again: another tab may have saved another slot (last save wins)
    slots[slotFor(setup)] = {
      course: UI.course.get(), setup: setupSig(setup), topics: setup.terms ? null : topicsSig(), code: board.code, version: board.version,
      letters: board.letters.map((row) => row.join("")),
      words: board.words.map((w) => ({ id: w.id, r: w.cells[0].r, c: w.cells[0].c, dir: w.dir.slice(), color: w.color, hint: w.termHint, box: w.box, asked: w.asked ? true : undefined })),
      found: board.found.slice(), status: board.status,
      picks: board.picks.length ? board.picks.slice() : undefined,
      asking: board.asking ? { id: board.words[board.asking.i].id, wrong: board.asking.wrong.map((i) => board.words[i].id) } : undefined
    };
    UI.store.set(BOARDS_KEY, { version: BOARDS_VERSION, slots });
  }
  const isInt = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;
  // A saved board as a board, or null if it no longer fits: another setup, topics or board code
  // (code: the link's, on page load only), an unknown or respelled term, or anything malformed
  function restore(x, code, version) {
    if (!x || !sameJSON(x.setup, setupSig(setup))) return null;
    if (!setup.terms && !sameJSON(x.topics, topicsSig())) return null;
    const v = x.version === undefined ? 1 : x.version;   // a save may have none
    if (!isInt(v, 1, 999) || (code != null && (x.code !== code || v !== version))) return null;
    const rows = setup.h, cols = setup.w;
    if (!isInt(x.code, 100000, 999999) || !["playing", "done", "gaveup"].includes(x.status)) return null;
    if (!Array.isArray(x.letters) || x.letters.length !== rows ||
        x.letters.some((row) => typeof row !== "string" || row.length !== cols || /[^A-Z]/.test(row))) return null;
    const letters = x.letters.map((row) => row.split(""));
    if (!Array.isArray(x.words) || x.words.length < COUNT_MIN || !Array.isArray(x.found)) return null;
    const words = [];
    for (const s of x.words) {
      const t = s && TERM_BY_ID.get(s.id);
      if (!t || words.some((w) => w.id === t.id) || !Array.isArray(s.dir) || !DIR_KEYS.includes(s.dir.join(","))) return null;
      if (!isInt(s.r, 0, rows - 1) || !isInt(s.c, 0, cols - 1) || !isInt(s.color, 1, COLORS)) return null;
      const [dr, dc] = s.dir, cells = [];
      for (let i = 0; i < t.w.length; i++) {
        const r = s.r + dr * i, c = s.c + dc * i;
        if (r < 0 || c < 0 || r >= rows || c >= cols || letters[r][c] !== t.w[i]) return null;
        cells.push({ r, c });
      }
      const w = wordEntry(t, cells, dr, dc);
      const b = s.box;
      w.box = b && isInt(b.r0, 0, rows - 1) && isInt(b.r1, b.r0, rows - 1) && isInt(b.c0, 0, cols - 1) && isInt(b.c1, b.c0, cols - 1)
        ? { r0: b.r0, r1: b.r1, c0: b.c0, c1: b.c1 } : null;
      Object.assign(w, { color: s.color, termHint: s.hint === true, asked: s.asked === true, found: false, revealed: false });
      words.push(w);
    }
    const cellColor = Array.from({ length: rows }, () => Array.from({ length: cols }, () => []));
    for (const id of x.found) {
      const w = words.find((v) => v.id === id);
      if (!w || w.found) return null;
      w.found = true;
      w.cells.forEach((p) => cellColor[p.r][p.c].push(w.color));
    }
    const all = words.every((w) => w.found);   // all found means done, and done means all found
    if ((x.status === "playing" && all) || (x.status === "done" && !all)) return null;
    if (x.status === "gaveup") words.forEach((w) => { w.revealed = !w.found; });
    // Match the clue: anything malformed is left out, and the word counts as matched
    const at = (id) => words.findIndex((w) => w.id === id);
    const picks = (Array.isArray(x.picks) ? x.picks : []).filter((p) => p && at(p.term) >= 0 && at(p.picked) >= 0 && p.term !== p.picked)
      .map((p) => ({ term: p.term, picked: p.picked }));
    const q = x.asking, qi = q ? at(q.id) : -1;
    const asking = setup.match && x.status === "playing" && qi >= 0 && words[qi].found
      ? { i: qi, wrong: [], choices: choicesFor(words, x.code, qi) } : null;
    if (asking) asking.wrong = (Array.isArray(q.wrong) ? q.wrong : []).map(at).filter((i) => i !== qi && asking.choices.includes(i));
    return {
      picks, asking,
      code: x.code, version: v, rows, cols, letters, words, requested: setup.count,
      fit: poolFor(setup).filter((t) => fitsBoard(t, cols, rows)).length,
      status: x.status, found: x.found.slice(), cellColor, restored: true,
      hintsUsed: words.filter((w) => w.termHint).length + words.filter((w) => w.box).length
    };
  }
  // Shows the saved board for this setup's slot if it still fits (true), else leaves the board alone
  function loadBoard(code, version) {
    const b = restore(readSlots()[slotFor(setup)], code, version);
    if (!b) return false;
    showBoard(b);
    return true;
  }

  // What a reset would clear, for the confirm dialogs
  function lostText() {
    const h = board.hintsUsed;
    return "Your puzzle in progress (" + board.found.length + " / " + board.words.length + " found" +
      (h ? ", " + plural(h, "hint", "hints") + " used" : "") + ") will be cleared.";
  }

  // A dealt or restored board on screen. An empty deal (too few terms fit) shows the empty card in
  // place of the board and the clues; nothing is dealt or saved (board stays null).
  function showBoard(b, seedK) {
    closeHintMenu();
    closeAsk();
    pending = null; drag = null; cursor = { r: 0, c: 0 };
    lastDeal = b;
    let note = "";
    $("empty").hidden = !b.empty;
    $("split").hidden = !!b.empty;
    if (b.empty) {
      board = null;
      $("clues").innerHTML = "";
      $("emptyText").textContent = "A puzzle needs at least " + COUNT_MIN + " terms that fit the grid. " +
        (setup.terms ? "Your chosen terms have " : "These topics have ") + b.fit + ".";
      $("emptyBtn").textContent = setup.terms ? "Change terms" : "Choose topics";
      $("emptyBtn").hidden = !!setup.terms && !termPicker;   // without the term picker: New puzzle… only
    } else {
      board = b;
      renderGrid();
      renderClues();
      const n = b.words.length;
      if (!seedK && n < Math.min(setup.count, maxTerms(setup.w, setup.h))) {
        note = "Only " + n + " terms fit " + (setup.terms ? "from your chosen terms" : "the selected topics") + ", so this puzzle has " + n + " words.";
      }
    }
    $("done").hidden = true;
    renderOverlay();
    renderSummary();
    renderAsk();
    updateProgress();
    if (board && board.status !== "playing") showDone();   // a finished board restored
    if (seedK && board) {
      // Find the crossing words so the shared center cell shows every color
      board.words.forEach((w, i) => { if (w.seed) foundWord(i, true); });
      note = "Overlap test: " + seedK + " words cross at the center cell and are already found. The topics are ignored for them.";
    }
    $("note").textContent = note;
    sizeBoard();   // again: the summary and the note above the board may have moved it
    writeAddress();
    renderDev();
    keepFocus();
  }
  // Play again, Change topics and Change terms sit in panels a deal hides (the finished panel, the
  // empty card): focus moves to the grid, or to the empty card's button if the deal is empty again
  function keepFocus() {
    const a = document.activeElement;
    if (!a || !(a.closest("#done") || a.closest("#empty")) || a.offsetParent !== null) return;
    (board ? gridEl : $("emptyBtn")).focus({ preventScroll: !board });
  }

  // ---------- The address ----------
  function linkParams() {
    const keep = location.search.replace(/^\?/, "").split("&")
      .filter((p) => p && !/^(level|size|count|hints|match|title|terms|board|course)(=|$)/.test(p));
    const s = setup, add = [];
    if (s.level !== DEFAULTS.level) add.push("level=" + s.level);
    if (s.w !== DEFAULTS.w || s.h !== DEFAULTS.h) add.push("size=" + s.w + "x" + s.h);
    if (s.count !== DEFAULTS.count) add.push("count=" + s.count);
    if (!s.hints) add.push("hints=off");
    if (!s.match) add.push("match=off");
    if (s.title) add.push("title=" + encodeURIComponent(s.title));
    if (s.terms) add.push("terms=" + s.terms.map(encodeURIComponent).join(","));
    if (board) add.push("board=" + codeText(board));
    add.push("course=" + encodeURIComponent(UI.course.get()));
    return keep.concat(add);
  }
  function writeAddress() {
    try {
      history.replaceState(null, "", location.pathname + "?" + linkParams().join("&") + location.hash);
    } catch (err) { /* some browsers block this on file:// pages */ }
  }

  // ---------- Summary line ----------
  function renderSummary() {
    $("sumTitle").hidden = !setup.title;
    $("sumTitle").textContent = setup.title;   // plain text, never HTML
    const n = board ? board.words.length : setup.count;
    const what = setup.terms ? n + " of " + sourceLabel(setup) : plural(n, "term", "terms") + " · " + sourceLabel(setup);
    $("sumSetup").textContent = [LEVELS[setup.level].label, setup.w + "×" + setup.h, what].concat(setup.match ? "Match the clue" : []).join(" · ");
  }

  // ---------- Board size ----------
  // The automatic size is modest: the largest square that lets the grid and its stats fit the
  // window below the page's header, from AUTO_MIN to AUTO_MAX, or smaller where the width or the
  // window calls for it (big boards, short windows, phones), or a little smaller so the clues beside
  // it keep two columns. The player can make the board bigger
  // or smaller with the corner handle ("The player's own size" below), up to CAP or the width.
  // Letters are R_FIT of the square, up to FONT_TOP. When that would be under the letter floor
  // (PV.minFont) they hold the floor, up to R_MAX of the square, and only then shrink further. The
  // clues move below the board when the width beside them would make the letters smaller than the
  // floor (PV.minFont), whatever size the board has now. The window's height shrinks the board only
  // down to that same letter size; past it the page scrolls.
  const CAP = 56, R_FIT = 0.67, R_MAX = 0.75, GAP = 2;   // GAP must match .grid's gap
  const AUTO_MIN = 24, AUTO_MAX = 32;
  const FONT_TOP = 31, FONT_MIN = 11, FIT_SLACK = 16, SPLIT_GAP = 16;
  const CLUES_MIN = 280;   // the clues' card beside the board, on very short windows
  // 11px letters at the least, but never wider than 90% of a phone's tiny squares
  const fontFor = (tile) => Math.max(Math.min(FONT_MIN, Math.floor(tile * 0.9)),
    Math.min(PV.minFont, Math.floor(tile * R_MAX)), Math.min(FONT_TOP, Math.round(tile * R_FIT)));
  const SQUARE_KEY = "word-search.square";
  let ownSquare = (() => { const v = UI.store.get(SQUARE_KEY, null); return Number.isInteger(v) && v >= 1 && v <= CAP ? v : null; })();
  let sizeInfo = null;
  function sizeBoard() {
    if (!board || !cellEls.length) return;
    const boardEl = $("board"), fitEl = $("boardFit"), statsEl = $("stats"), split = $("split");
    const cs = getComputedStyle(boardEl);
    const padX = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight) + parseFloat(cs.borderLeftWidth) + parseFloat(cs.borderRightWidth);
    const { rows, cols } = board;
    const fitWFor = (cardW) => Math.floor((cardW - padX - (cols - 1) * GAP) / cols);
    // Beside or below, and the widest the board may be, come from the split's width, never from the
    // board's own (measuring that would make the ResizeObserver flip the layout back and forth)
    const twoCols = window.matchMedia("(min-width: 1000px)").matches;
    const besideW = Math.floor((split.clientWidth - SPLIT_GAP) * 2 / 3);
    let below;
    if (PV.big === "beside") below = false;
    else if (PV.big === "below25") below = cols >= BELOW_FROM;
    else below = fontFor(Math.min(CAP, fitWFor(besideW))) < PV.minFont;
    below = below && twoCols;
    if (split.classList.contains("below") !== below) split.classList.toggle("below", below);
    const beside = twoCols && !below;
    const padY = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
    const borderY = boardEl.offsetHeight - boardEl.clientHeight;
    // Only the stats are reserved under the grid (not the done panel); anything else that should
    // fit the window with the grid must be added here. Anything that should match the grid's width
    // goes inside #boardFit.
    const statsH = statsEl.offsetHeight + parseFloat(getComputedStyle(statsEl).marginTop);
    const availH = window.innerHeight - padY - borderY - statsH - FIT_SLACK;
    const top = boardEl.getBoundingClientRect().top + window.scrollY;
    const heightFor = (h) => Math.floor((h - (rows - 1) * GAP) / rows);
    const fitW = fitWFor(beside ? besideW : split.clientWidth);
    const fitH = heightFor(availH), fitV = heightFor(availH - top);   // the window alone; the window below the header
    const floor = Math.ceil(PV.minFont / R_MAX);   // the smallest square the height may force
    const most = Math.max(1, Math.min(CAP, fitW));
    // Beside the board, two columns of clues where that leaves squares of AUTO_MIN or more
    const cluesCs = getComputedStyle($("cluesCard"));
    const twoColW = COL_MIN * 2 + COL_GAP + parseFloat(cluesCs.paddingLeft) + parseFloat(cluesCs.paddingRight) + parseFloat(cluesCs.borderLeftWidth) + parseFloat(cluesCs.borderRightWidth);
    const roomy = beside ? fitWFor(split.clientWidth - SPLIT_GAP - twoColW) : 0;
    const auto = Math.max(1, Math.min(most, AUTO_MAX, Math.max(fitH, floor), Math.max(fitV, AUTO_MIN), roomy >= AUTO_MIN ? roomy : AUTO_MAX));
    const least = Math.min(floor, auto);
    const tile = ownSquare === null ? auto : clamp(ownSquare, least, most);
    const font = fontFor(tile);
    const limit = ownSquare !== null ? "the player's own size" : tile === AUTO_MAX ? "the 32px automatic size"
      : tile === fitW ? "width" : tile === fitV || tile === fitH ? "window height"
      : tile === roomy ? "room for two columns of clues"
      : tile === AUTO_MIN ? "the 24px automatic floor (the page may scroll)" : "letter floor (the page scrolls)";
    const gridW = tile * cols + GAP * (cols - 1);
    fitEl.style.setProperty("--cols", cols);
    fitEl.style.setProperty("--cell", tile + "px");
    fitEl.style.setProperty("--gap", GAP + "px");
    fitEl.style.setProperty("--cell-r", (tile < 20 ? 2 : 4) + "px");
    fitEl.style.setProperty("--grid-w", gridW + "px");
    split.style.setProperty("--board-w", Math.ceil(gridW + padX) + "px");   // beside the clues, the card hugs the board
    // Beside the board, the clues' card ends inside the window and its list scrolls (style.css)
    split.style.setProperty("--clues-h", Math.max(CLUES_MIN, Math.floor(window.innerHeight - top - FIT_SLACK)) + "px");
    $("grid").style.fontSize = font + "px";
    board.cell = tile;
    renderOverlay();
    sizeInfo = { tile, font, limit, below, twoCols, beside, auto, least, most, besideFont: fontFor(Math.min(CAP, fitWFor(besideW))) };
    renderHandle();
    renderSizes();
    renderAskBar();
    if (!beside) showOnly(null, true);
    else if (board.asking) showOnly(board.asking.choices, true);
    markMore();
  }
  if ("ResizeObserver" in window) new ResizeObserver(sizeBoard).observe($("split"));
  window.addEventListener("resize", sizeBoard);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(sizeBoard);

  // ---------- The player's own size ----------
  // The handle in the board's corner (#sizer): drag it, or arrow keys (it's a slider). The size is
  // kept on the device as the square's size ("word-search.square") for every puzzle, limited to
  // what fits each one, and never written to the address. Double-click, or Reset size, goes back to
  // the automatic size. Hidden when the board has no real room to change (phones).
  const sizer = $("sizer"), SIZER_RANGE = 4;
  let sizing = null;
  function renderHandle() {
    const z = sizeInfo;
    sizer.hidden = z.most - z.least < SIZER_RANGE;
    sizer.setAttribute("aria-valuemin", z.least);
    sizer.setAttribute("aria-valuemax", z.most);
    sizer.setAttribute("aria-valuenow", z.tile);
    sizer.setAttribute("aria-valuetext", z.tile + " pixel squares" + (ownSquare === null ? ", automatic" : ""));
    $("sizeReset").hidden = ownSquare === null || sizer.hidden || !!(sizing && sizing.first);
  }
  function setSquare(n, keep) {
    const v = n === null ? null : clamp(n, sizeInfo.least, sizeInfo.most);
    if (v !== ownSquare) { ownSquare = v; sizeBoard(); }
    if (keep) UI.store.set(SQUARE_KEY, ownSquare);
  }
  sizer.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 || !sizeInfo) return;
    e.preventDefault();
    sizer.focus({ preventScroll: true });
    try { sizer.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    // Where the board is centered in a wider card (clues below, one column), its right edge moves
    // only half as far as its width grows
    sizing = { x: e.pageX, y: e.pageY, tile: sizeInfo.tile, half: sizeInfo.beside ? 1 : 2, first: ownSquare === null };
  });
  sizer.addEventListener("pointermove", (e) => {
    if (!sizing) return;
    const dx = (e.pageX - sizing.x) * sizing.half / board.cols, dy = (e.pageY - sizing.y) / board.rows;
    const n = sizing.tile + Math.round(Math.abs(dx) > Math.abs(dy) ? dx : dy);
    if (n !== sizing.tile || sizing.moved) { sizing.moved = true; setSquare(n); }
  });
  // Reset size shows only once the first drag ends, so the card doesn't grow under the pointer
  function endSizing() {
    if (!sizing) return;
    const moved = sizing.moved;
    sizing = null;
    if (moved) setSquare(ownSquare, true);
    renderHandle();
  }
  sizer.addEventListener("pointerup", endSizing);
  sizer.addEventListener("pointercancel", endSizing);
  sizer.addEventListener("dblclick", () => setSquare(null, true));
  sizer.addEventListener("keydown", (e) => {
    const step = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 5, PageDown: -5 }[e.key];
    const to = step ? sizeInfo.tile + step : e.key === "Home" ? sizeInfo.least : e.key === "End" ? sizeInfo.most : null;
    if (to === null) return;
    e.preventDefault();
    setSquare(to, true);
  });
  $("sizeReset").addEventListener("click", () => {
    setSquare(null, true);
    if (!sizer.hidden) sizer.focus({ preventScroll: true });
    say("Automatic board size.");
  });

  // ---------- Rendering ----------
  const gridEl = $("grid");
  function renderGrid() {
    gridEl.innerHTML = "";
    cellEls = [];
    for (let r = 0; r < board.rows; r++) {
      const row = el("div");
      row.setAttribute("role", "row");
      const rowEls = [];
      for (let c = 0; c < board.cols; c++) {
        const d = el("div", "cell", board.letters[r][c]);
        d.id = "cell-" + r + "-" + c;
        d.setAttribute("role", "gridcell");
        d.dataset.r = r; d.dataset.c = c;
        d.setAttribute("aria-label", "Row " + (r + 1) + ", column " + (c + 1) + ", " + board.letters[r][c]);
        row.appendChild(d); rowEls.push(d);
      }
      gridEl.appendChild(row);
      cellEls.push(rowEls);
    }
    sizeBoard();
    paint();
  }

  const BULB = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18h6"/><path d="M10 21h4"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0 0 12 3z"/></svg>';
  function renderClues() {
    const ul = $("clues");
    ul.innerHTML = "";
    clueEls = board.words.map((w, i) => {
      w.sunk = w.found && !isAsked(i);   // a reopened puzzle's found clues are already at the bottom
      const li = el("li", "clue");
      li.id = "clue-" + i;
      li.style.setProperty("--edge", "var(--hle-" + w.color + ")");
      const num = el("span", "num", String(i + 1));
      num.setAttribute("aria-hidden", "true");
      const body = el("div", "clue-body");
      body.append(el("span", "term"), el("p", "def", w.clue));
      li.append(num, body);
      if (setup.hints) {
        const hb = el("button", "icon-btn hint-btn");
        hb.type = "button";
        hb.innerHTML = BULB;
        hb.setAttribute("aria-haspopup", "dialog");
        hb.setAttribute("aria-expanded", "false");
        hb.dataset.i = i;
        li.appendChild(hb);
      }
      return li;
    });
    only = laid = null;
    cluesOf = board;
    $("cluesCard").classList.remove("asking");
    layoutClues(true);
    clueEls.forEach((li, i) => updateClue(i));
  }
  // The clues in columns, each its own list read top to bottom (1 to 5, then 6 to 10), with the found
  // ones at the bottom of their column ("Found clues move down" below): one or two beside the board, as many as fit below it. From the card's width, not the lists' (their
  // scrollbar would change it); a column that's there stays until it's clearly too narrow, so a
  // page scrollbar coming and going can't flip it.
  const COL_MIN = 280, COL_KEEP = 265, COL_GAP = 6;   // COL_GAP must match .clues' gap
  let clueEls = [], clueCols = 0;
  function layoutClues(fresh) {
    if (!board || !clueEls.length) return;
    const card = $("cluesCard"), cs = getComputedStyle(card);
    const w = card.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const most = sizeInfo && sizeInfo.beside ? 2 : clueEls.length;
    const fits = (min) => clamp(Math.floor((w + COL_GAP) / (min + COL_GAP)), 1, most);
    const ids = laid || range(0, clueEls.length);
    const n = laid ? 1 : !fresh && clueCols > fits(COL_MIN) ? Math.min(clueCols, fits(COL_KEEP)) : fits(COL_MIN);
    if (!fresh && n === clueCols) return;
    clueCols = n;
    clueEls.forEach(stopMove);
    const box = $("clues"), focus = box.contains(document.activeElement) ? document.activeElement : null, top = box.scrollTop;
    const cols = [];
    let at = 0;
    for (let k = 0; k < n; k++) {
      const len = Math.ceil((ids.length - at) / (n - k));
      const col = el("ol", "clue-col");
      if (n > 1) col.setAttribute("aria-label", "Clues " + (at + 1) + " to " + (at + len));
      col.append(...columnOrder(ids.slice(at, at + len)));
      cols.push(col);
      at += len;
    }
    box.style.setProperty("--clue-cols", n);
    box.replaceChildren(...cols);
    box.scrollTop = top;
    markMore();
    if (focus) focus.focus({ preventScroll: true });
  }
  // The list fades at its bottom edge while more clues are below it
  function markMore() {
    const box = $("clues");
    box.classList.toggle("more", box.scrollHeight - box.clientHeight - box.scrollTop > 4);
  }
  $("clues").addEventListener("scroll", markMore, { passive: true });
  if ("ResizeObserver" in window) new ResizeObserver(() => { layoutClues(); markMore(); }).observe($("cluesCard"));

  // ---------- Found clues move down ----------
  // One thing at a time: the letters and the clue take the color together and the term opens;
  // REST_MS after the find, with nothing else moving, the clue slides down to its place among its
  // column's found clues (in number order) while the clues it passes slide up. Only its column
  // moves. w.sunk: at the bottom; columnOrder puts those last, so a reload, a finished puzzle
  // (number order again) and new columns need nothing more.
  // The list holds still while it's in use (the pointer or a finger on it, focus in it, the hint
  // menu open) or covered (UI.pause), so a hint button never slides from under a tap; the move
  // waits for that to end. Every change to those calls sinkFound().
  const REST_MS = 1500;
  const range = (from, len) => Array.from({ length: len }, (_, k) => from + k);
  const columnOrder = (ids) => ids.filter((i) => !board.words[i].sunk).concat(ids.filter((i) => board.words[i].sunk)).map((i) => clueEls[i]);
  let overClues = false, touching = false;
  const cluesInUse = () => overClues || touching || !$("hintMenu").hidden || $("clues").contains(document.activeElement) || !!board.asking || UI.pause.active();
  function stopMove(li) {
    if (li._move) { li._move.cancel(); li._move = null; }
    li.classList.remove("sinking");
  }
  function restThenSink(i) {
    const of = board;
    board.words[i].restUntil = performance.now() + REST_MS;
    setTimeout(() => { if (board === of) sinkFound(); }, REST_MS + 20);
  }
  function sinkFound() {
    if (!board || !clueEls.length) return;
    const now = performance.now();
    if (only || laid) {   // the question's clues are showing: once the answer has rested, back to the whole list
      if (only && !board.asking && !UI.pause.active() && board.words.every((w) => !w.found || now >= (w.restUntil || 0))) showOnly(null);
      return;
    }
    if (cluesInUse()) return;
    const due = board.words.map((w, i) => i).filter((i) => { const w = board.words[i]; return w.found && !isAsked(i) && !w.sunk && now >= (w.restUntil || 0); });
    if (!due.length) return;
    const cols = new Map();
    due.forEach((i) => { board.words[i].sunk = true; const c = clueEls[i].parentNode; cols.set(c, (cols.get(c) || []).concat(clueEls[i])); });
    cols.forEach((moving, col) => {
      const lis = clueEls.filter((li) => li.parentNode === col);
      const place = () => { if (lis[0].parentNode === col) col.append(...columnOrder(lis.map((li) => clueEls.indexOf(li)))); };
      if (UI.motion.reduced()) { UI.motion.through(col, () => { if (clueEls.includes(lis[0])) place(); }); return; }
      const from = lis.map((li) => li.getBoundingClientRect().top);   // where each is now, also mid-move
      lis.forEach(stopMove);
      place();
      lis.forEach((li, k) => {
        const dy = from[k] - li.getBoundingClientRect().top;
        if (Math.abs(dy) < 0.5) return;
        if (moving.includes(li)) li.classList.add("sinking");   // in front of the clues it passes
        li._move = li.animate([{ transform: "translateY(" + dy + "px)" }, { transform: "none" }],
          { duration: UI.motion.ms("long"), easing: getComputedStyle(document.documentElement).getPropertyValue("--ease-move").trim() || "ease-out" });
        li._move.onfinish = () => stopMove(li);
      });
    });
  }
  const sinkSoon = () => setTimeout(sinkFound, 60);   // after focus has landed, and past a quick re-entry
  $("clues").addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") overClues = true; });
  $("clues").addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") { overClues = false; sinkSoon(); } });
  $("clues").addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse") touching = true; });
  ["pointerup", "pointercancel"].forEach((t) => window.addEventListener(t, () => { if (touching) { touching = false; sinkSoon(); } }));
  $("clues").addEventListener("focusout", sinkSoon);
  UI.pause.onChange((on) => { if (!on) sinkSoon(); });
  // A mark in place of a clue's number: an icon, and its meaning for screen readers
  const numMark = (icon, words) => [UI.glyph(icon), el("span", "sr-only", words)];
  function updateClue(i, grow) {
    const w = board.words[i], li = clueEls[i];
    if (!li) return;
    const term = li.querySelector(".term"), wasOpen = term.offsetHeight > 0;
    const got = w.found && !isAsked(i);   // found, and matched to this clue
    const ruled = !!board.asking && board.asking.wrong.includes(i);
    li.classList.toggle("found", got);
    li.classList.toggle("ruled", ruled);
    li.classList.toggle("hinted", w.termHint);
    li.classList.toggle("revealed", w.revealed);
    li.style.background = got ? "var(--hl-" + w.color + ")" : "";
    li.querySelector(".num").replaceChildren(...(got ? numMark("check", "Found") : ruled ? numMark("cross", "Ruled out") : [String(i + 1)]));
    term.textContent = got || w.revealed || w.termHint ? w.term : "";
    renderPick(i, li);
    if (w.revealed) term.appendChild(el("span", "tag", "Not found"));
    else if (w.termHint && !got) term.appendChild(el("span", "tag", "Hint"));
    // The term's line opens by growing (a find, a hint), so the clues below slide down for it
    if (grow && !wasOpen && term.offsetHeight && !UI.motion.reduced()) {
      const css = getComputedStyle(document.documentElement);
      term.animate([{ height: 0, opacity: 0, overflow: "hidden" }, { height: term.offsetHeight + "px", opacity: 1, overflow: "hidden" }],
        { duration: UI.motion.ms("medium"), easing: css.getPropertyValue("--ease-arrive").trim() || "ease-out" });
    }
    const hb = li.querySelector(".hint-btn");
    if (hb) {
      hb.hidden = got || w.revealed || board.status !== "playing";
      hb.style.visibility = board.asking || laid ? "hidden" : "";   // its space stays, so the clue doesn't rewrap
      const both = w.termHint && !!w.box;
      hb.disabled = both;
      hb.setAttribute("aria-label", (both ? "Both hints used for clue " : "Hint for clue ") + (i + 1));
      hb.title = both ? "Both hints used" : "Hint";
    }
  }

  // 1 word: solid. 2: split diagonally. 3: three bands. 4+: quadrants (last 4 words).
  function cellBackground(list) {
    const v = (k) => "var(--hl-" + k + ")";
    if (!list.length) return "";
    if (list.length === 1) return v(list[0]);
    if (list.length === 2) return "linear-gradient(135deg, " + v(list[0]) + " 50%, " + v(list[1]) + " 50%)";
    if (list.length === 3) {
      const [a, b, c] = list;
      return "linear-gradient(135deg, " + v(a) + " 33.3%, " + v(b) + " 33.3%, " + v(b) + " 66.6%, " + v(c) + " 66.6%)";
    }
    const [a, b, c, d] = list.slice(-4);
    return "conic-gradient(" + v(a) + " 0deg 90deg, " + v(b) + " 90deg 180deg, " + v(c) + " 180deg 270deg, " + v(d) + " 270deg 360deg)";
  }
  function lineCells(a, b) {
    const dr = b.r - a.r, dc = b.c - a.c;
    if (!(dr === 0 || dc === 0 || Math.abs(dr) === Math.abs(dc))) return null;
    const len = Math.max(Math.abs(dr), Math.abs(dc));
    const sr = Math.sign(dr), sc = Math.sign(dc);
    const out = [];
    for (let i = 0; i <= len; i++) out.push({ r: a.r + sr * i, c: a.c + sc * i });
    return out;
  }
  // ?dev "Hidden words": each word outlined, with its direction on its first letter
  const ARROWS = { "0,1": "→", "1,0": "↓", "1,1": "↘", "-1,1": "↗", "0,-1": "←", "-1,0": "↑", "-1,-1": "↖", "1,-1": "↙" };
  // Redraw highlights. `preview` = cells currently being selected.
  function paint(preview) {
    if (!board) return;
    const sel = new Set((preview || []).map(key));
    const dev = PV.dirs === "on" ? new Map() : null;
    const asked = board.asking ? new Set(askedTerm().cells.map(key)) : null;
    if (dev) board.words.forEach((w) => w.cells.forEach((p, i) => { if (i === 0) dev.set(key(p), ARROWS[w.dir.join(",")]); else if (!dev.has(key(p))) dev.set(key(p), ""); }));
    gridEl.classList.toggle("dev-dirs", !!dev);
    for (let r = 0; r < board.rows; r++) for (let c = 0; c < board.cols; c++) {
      const e = cellEls[r][c], isSel = sel.has(r + "," + c);
      e.className = "cell";
      e.style.background = isSel ? "" : cellBackground(board.cellColor[r][c]);
      // Found cells take --hl-ink (dark on the pastels in both modes); unfound keep --heading
      e.style.color = !isSel && board.cellColor[r][c].length ? "var(--hl-ink)" : "";
      if (isSel) e.classList.add("sel");
      if (same(pending, { r, c })) e.classList.add("start");
      if (cursor.r === r && cursor.c === c) e.classList.add("cursor");
      if (asked && asked.has(r + "," + c)) e.classList.add("asked");
      const mark = dev && dev.get(r + "," + c);
      if (dev && dev.has(r + "," + c)) e.classList.add("dev-word");
      if (mark) e.dataset.arrow = mark; else delete e.dataset.arrow;
    }
    gridEl.setAttribute("aria-activedescendant", "cell-" + cursor.r + "-" + cursor.c);
  }

  // Hint boxes (with their clue numbers) and revealed answers, drawn over the grid in the words'
  // outline colors, from board.cell (the square size sizeBoard set). Redrawn on every resize
  // (sizeBoard), find, hint and give up: anything new that changes boxes or answers calls it.
  const SVGNS = "http://www.w3.org/2000/svg";
  function svgEl(tag, attrs, style) {
    const e = document.createElementNS(SVGNS, tag);
    Object.keys(attrs).forEach((k) => e.setAttribute(k, attrs[k]));
    if (style) e.setAttribute("style", style);
    return e;
  }
  function renderOverlay() {
    const svg = $("overlay");
    svg.innerHTML = "";
    if (!board || !board.cell) return;
    const cell = board.cell, pitch = cell + GAP;
    const W = cell * board.cols + GAP * (board.cols - 1), H = cell * board.rows + GAP * (board.rows - 1);
    svg.setAttribute("width", W); svg.setAttribute("height", H);
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    const center = (p) => [p.c * pitch + cell / 2, p.r * pitch + cell / 2];
    // Revealed answers: a rounded outline along the word, not a fill
    board.words.forEach((w) => {
      if (!w.revealed) return;
      const [x0, y0] = center(w.cells[0]), [x1, y1] = center(w.cells[w.cells.length - 1]);
      const len = Math.hypot(x1 - x0, y1 - y0), th = cell * 0.86;
      const ang = Math.atan2(y1 - y0, x1 - x0) * 180 / Math.PI;
      svg.appendChild(svgEl("rect", {
        class: "answer", x: -th / 2, y: -th / 2, width: len + th, height: th, rx: th / 2,
        transform: "translate(" + x0 + " " + y0 + ") rotate(" + ang + ")"
      }, "stroke:var(--hle-" + w.color + ")"));
    });
    // Hint boxes; their badges go on top of every box
    const badges = [];
    board.words.forEach((w, i) => {
      if (!w.box || w.found || w.revealed) return;
      const b = w.box;
      const x = b.c0 * pitch - 2, y = b.r0 * pitch - 2;
      const bw = (b.c1 - b.c0 + 1) * pitch - GAP + 4, bh = (b.r1 - b.r0 + 1) * pitch - GAP + 4;
      svg.appendChild(svgEl("rect", { class: "box", x, y, width: bw, height: bh, rx: 6 }, "stroke:var(--hle-" + w.color + ")"));
      badges.push({ x, y, i, color: w.color });
    });
    badges.forEach((b) => {
      svg.appendChild(svgEl("circle", { class: "badge-dot", cx: b.x + 2, cy: b.y + 2, r: 11 }, "fill:var(--hle-" + b.color + ")"));
      const t = svgEl("text", { class: "badge-num", x: b.x + 2, y: b.y + 2, "text-anchor": "middle", "dominant-baseline": "central" });
      t.textContent = String(b.i + 1);
      svg.appendChild(t);
    });
  }

  function updateProgress() {
    const n = board ? board.words.length : 0;
    const found = board ? board.words.filter((w) => w.found).length : 0;
    $("foundV").textContent = found + " / " + n;
    $("hintsV").textContent = board ? board.hintsUsed : 0;
    $("hintsStat").hidden = !setup.hints;
    $("giveUpBtn").disabled = !board || board.status !== "playing";
  }
  // Work in hand: a word found or a hint used, and the puzzle not finished
  const hasProgress = () => !!board && board.status === "playing" && (board.hintsUsed > 0 || board.words.some((w) => w.found));

  // ---------- Checking ----------
  function submit(a, b) {
    if (!board || board.status !== "playing" || board.asking) return;
    const cells = lineCells(a, b);
    if (!cells) { flashWrong([a, b]); return; }
    const str = cells.map((p) => board.letters[p.r][p.c]).join("");
    const idx = board.words.findIndex((w) => !w.found && (w.w === str || w.w === rev(str)));
    if (idx === -1) { flashWrong(cells); return; }
    foundWord(idx);
  }
  // quiet: ?dev finds, which skip Match the clue's question
  function foundWord(idx, quiet) {
    const w = board.words[idx];
    w.found = true;
    board.found.push(w.id);
    w.cells.forEach((p) => board.cellColor[p.r][p.c].push(w.color));
    const ask = !quiet && needsMatch(idx);
    if (ask) { w.asked = true; board.asking = { i: idx, wrong: [], choices: choicesFor(board.words, board.code, idx) }; }
    paint();
    renderOverlay();
    updateProgress();
    if (ask) { openQuestion(); return; }
    settleWord(idx);
    if (!quiet) say("Found " + w.term + ".");
    if (board.words.every((x) => x.found)) finish(false);
    else saveBoard();
  }
  // The word's clue takes its color and term, and moves down after a rest
  function settleWord(idx) {
    updateClue(idx, true);
    restThenSink(idx);
  }

  // ---------- Match the clue ----------
  // With setup.match on, a found word colors its letters but not its clue: the player picks which
  // clue it answers (board.asking: the word, its choices, and the clues ruled out for it). The grid
  // waits, and so do clues on their way down (cluesInUse). The choices are its own clue and up to
  // CHOICES - 1 others not solved yet. Beside the board, the clue list shows only them ("The
  // question's clues"); when the list is under the board (one column, big boards) they open in a dialog (#askDialog), so the page needn't scroll back and forth,
  // with a bar under the grid (#askBar) to open it again. No question when the answer is already
  // known: a hint was used on the clue (the box carries its number), or it's the only one left.
  // A wrong pick never says whose clue it was, since that would give away a hidden word;
  // board.picks keeps it for Compare mix-ups at the end.
  const ASK_REST_MS = 700, ASK_DONE_MS = 1100;   // the find alone before the dialog; the answer alone before it closes
  const isAsked = (i) => !!board && !!board.asking && board.asking.i === i;
  const known = (w) => w.termHint || !!w.box;
  const isChoice = (i) => !!board.asking && (isAsked(i) || (board.asking.choices.includes(i) && !board.words[i].found));
  // The choices for word i, in clue order. Drawn from the board code, so a reload has the same ones.
  const CHOICES = 4;
  function choicesFor(words, code, i) {
    const others = range(0, words.length).filter((k) => k !== i && !words[k].found && !known(words[k]));
    return shuffleR(others, mulberry32(code * 64 + i)).slice(0, CHOICES - 1).concat(i).sort((a, b) => a - b);
  }
  const needsMatch = (idx) => setup.match && !known(board.words[idx]) && board.words.some((w) => !w.found && !known(w));
  const askedTerm = () => board.words[board.asking.i];
  let askTimer = 0;
  function openQuestion() {
    const w = askedTerm(), of = board;
    pending = null;
    setAskMsg("");
    refreshAsk();
    showOnly(sizeInfo.beside ? board.asking.choices : null);
    saveBoard();
    say("Found " + w.term + ". Which clue does it match?");
    if (sizeInfo.beside) $("ask").focus({ preventScroll: true });   // Tab goes on to the choices
    else { clearTimeout(askTimer); askTimer = setTimeout(() => { if (board === of && board.asking && !UI.pause.active()) openAskDialog(); }, ASK_REST_MS); }
  }
  // Everything the question shows, from board.asking
  function refreshAsk() {
    board.words.forEach((w, i) => updateClue(i));
    paint();
    renderAsk();
  }
  function setAskMsg(text) { $("askMsg").textContent = text; $("askDlgMsg").textContent = text; }
  function renderAsk() {
    const on = !!board && setup.match && board.status === "playing", q = on && board.asking;
    $("ask").hidden = !on;
    $("ask").classList.toggle("open", !!q);
    $("ask").style.background = q ? "var(--hl-" + askedTerm().color + ")" : "";
    $("askQ").replaceChildren(...(q ? ["Which clue matches ", el("strong", null, askedTerm().term), "?"]
      : ["Find a term, then pick its clue."]));
    gridEl.classList.toggle("waiting", !!q);
    renderAskBar();
  }
  // The question's clues: beside the board, the list shows only the choices, in one column, from the
  // question until the answer has rested (sinkFound). Then the whole list comes back where it was,
  // with the found clue already at the bottom of its column. only: what the list should show (null:
  // every clue); laid: what it shows now, which follows once the old list has faded out.
  let only = null, laid = null, cluesOf = null, keepTop = 0;
  function showOnly(ids, now) {
    if (!board || cluesOf !== board || (ids === only && ids === laid)) return;
    only = ids;
    if (now) layOnly(); else UI.motion.through($("clues"), layOnly);
  }
  function layOnly() {
    if (!board || cluesOf !== board || only === laid) return;
    const box = $("clues"), card = $("cluesCard");
    if (!laid) { keepTop = box.scrollTop; card.style.setProperty("--keep-h", card.offsetHeight + "px"); }
    laid = only;
    card.classList.toggle("asking", !!laid);   // the card keeps its height (style.css)
    if (!laid) {
      setAskMsg("");
      board.words.forEach((w, i) => { if (w.found && !isAsked(i)) w.sunk = true; });
    }
    layoutClues(true);
    board.words.forEach((w, i) => updateClue(i));
    box.scrollTop = laid ? 0 : keepTop;
    markMore();
  }
  function renderAskBar() {
    const show = !!board && !!board.asking && !!sizeInfo && !sizeInfo.beside;
    $("askBar").hidden = !show;
    if (show) $("askBarBtn").replaceChildren("Pick the clue for ", el("strong", null, askedTerm().term), "…");
  }
  // A choice is a button over its whole clue
  function renderPick(i, li) {
    let b = li.querySelector(".pick");
    const on = isChoice(i) && !board.asking.wrong.includes(i);
    if (!on) { if (b) b.remove(); return; }
    if (!b) {
      b = el("button", "pick state-layer");
      b.type = "button";
      b.dataset.pick = i;
      li.appendChild(b);
    }
    b.setAttribute("aria-label", "Clue " + (i + 1) + ": " + board.words[i].clue);
  }
  function pickClue(i) {
    if (!board || !board.asking || !isChoice(i) || board.asking.wrong.includes(i)) return;
    const idx = board.asking.i, w = board.words[idx];
    if (i !== idx) {
      board.asking.wrong.push(i);
      board.picks.push({ term: w.id, picked: board.words[i].id });
      updateClue(i);
      renderDialogPicks();
      const msg = "Clue " + (i + 1) + " describes a different term. Try again.";
      setAskMsg(msg); say(msg);
      if (sizeInfo.beside && !$("askDialog").open) $("ask").focus({ preventScroll: true });   // the pressed button is gone
      saveBoard();
      return;
    }
    board.asking = null;
    refreshAsk();
    setAskMsg("Yes, clue " + (i + 1) + " is " + w.term + ".");
    say("Yes. Clue " + (i + 1) + " is " + w.term + ".");
    settleWord(idx);
    saveBoard();
    if (board.words.every((x) => x.found)) finish(false);
    if ($("askDialog").open) {   // the answer shows in the dialog for a moment, then it closes
      renderDialogPicks(idx);
      const of = board;
      askTimer = setTimeout(() => { if (board === of) closeAsk(); }, ASK_DONE_MS);
    } else gridEl.focus({ preventScroll: true });
  }
  $("clues").addEventListener("click", (e) => {
    const b = e.target.closest(".pick");
    if (b) { e.stopPropagation(); pickClue(Number(b.dataset.pick)); }
  });
  function renderDialogPicks(right) {
    if (!board) return;
    const list = $("askList"), done = right !== undefined, w = done ? board.words[right] : board.asking && askedTerm();
    if (!w) return;
    $("askTitle").textContent = "Which clue matches " + w.term + "?";
    if (done) {
      const b = list.querySelector('[data-pick="' + right + '"]');
      if (b) { b.classList.add("right"); b.style.background = "var(--hl-" + w.color + ")"; b.querySelector(".num").replaceChildren(...numMark("check", "Correct")); }
      list.querySelectorAll("button").forEach((x) => { if (x !== b) x.disabled = true; });
      return;
    }
    const focus = document.activeElement && document.activeElement.dataset.pick;
    list.replaceChildren(...board.words.map((x, i) => i).filter(isChoice).map((i) => {
      const out = board.asking.wrong.includes(i);
      const li = el("li"), b = el("button", "ask-choice state-layer" + (out ? " ruled" : ""));
      b.type = "button"; b.dataset.pick = i; b.disabled = out;
      const num = el("span", "num", out ? null : String(i + 1));
      if (out) num.append(...numMark("cross", "Ruled out"));
      b.append(num, el("span", "ask-text", board.words[i].clue));
      li.appendChild(b);
      return li;
    }));
    if (focus !== undefined && focus !== null) {   // the pressed choice is now off: on to the next one
      const left = Array.from(list.querySelectorAll("button:not(:disabled)"));
      const next = left.find((b) => Number(b.dataset.pick) > Number(focus)) || left[left.length - 1];
      if (next) next.focus({ preventScroll: true });
    }
  }
  $("askList").addEventListener("click", (e) => { const b = e.target.closest("[data-pick]"); if (b && !b.disabled) pickClue(Number(b.dataset.pick)); });
  function openAskDialog() {
    if (!board || !board.asking || $("askDialog").open) return;
    clearTimeout(askTimer);
    renderDialogPicks();
    UI.openModal("askDialog", { onClose: () => { clearTimeout(askTimer); gridEl.focus({ preventScroll: true }); } });
  }
  function closeAsk() {
    clearTimeout(askTimer);
    if ($("askDialog").open) UI.closeModal("askDialog");
  }
  $("askBarBtn").addEventListener("click", openAskDialog);
  // The grid waits: a press on it, or Enter, points back to the question
  function gridWaits() {
    if (sizeInfo.beside) { setAskMsg("Pick this term's clue first."); $("ask").focus({ preventScroll: true }); say("Pick the clue for " + askedTerm().term + " first."); }
    else openAskDialog();
  }
  // First tries, for the finished panel; "" when nothing was asked (every clue was hinted)
  function matchLine() {
    const asked = board.words.filter((w) => w.asked);
    if (!asked.length) return "";
    const first = asked.filter((w) => !board.picks.some((p) => p.term === w.id)).length;
    return " You matched " + first + " / " + asked.length + " on the first try.";
  }
  // Compare mix-ups: each term with the term whose clue was picked for it, once per pair
  function mixups() {
    const seen = new Set();
    return board.picks.filter((p) => { const k = [p.term, p.picked].sort().join("|"); return !seen.has(k) && seen.add(k); });
  }
  $("mixBtn").addEventListener("click", () => {
    if (!board) return;
    $("mixList").replaceChildren(...mixups().map((p) => {
      const li = el("li", "mix");
      [p.term, p.picked].forEach((id) => {
        const t = TERM_BY_ID.get(id), d = el("div", "mix-term");
        d.append(el("h3", null, t.term), el("p", null, t.definition));
        li.appendChild(d);
      });
      return li;
    }));
    UI.openModal("mixDialog");
  });

  function flashWrong(cells) {
    paint();
    cells.forEach((p) => { const e = cellEls[p.r][p.c]; e.style.background = ""; e.classList.add("wrong"); });
    say("Not a hidden word. Try again.");
    setTimeout(() => paint(), 450);
  }
  // The end of a run: the last word found (gaveUp false) or Give up. A restored finished board
  // goes through showDone only, not here.
  function finish(gaveUp) {
    board.status = gaveUp ? "gaveup" : "done";
    board.asking = null;
    const line = !gaveUp && results ? results.finish({ setting: setup.level, hints: board.hintsUsed > 0 }).text : null;
    showDone(line);
    saveBoard();
    say((gaveUp ? "Answers shown. " : "Puzzle complete! ") + $("doneText").textContent + (line ? " " + line + "." : ""));
    renderDev();
  }
  // The finished panel, for a puzzle just ended (line: finish's results line) or a finished one
  // restored (line undefined: the difficulty's count, read without recording)
  function showDone(line) {
    closeHintMenu();
    const gaveUp = board.status === "gaveup";
    const n = board.words.length, found = board.words.filter((w) => w.found).length;
    const hints = setup.hints ? (board.hintsUsed ? " with " + plural(board.hintsUsed, "hint", "hints") : " with no hints") : "";
    $("doneHead").textContent = gaveUp ? "Answers shown" : "Puzzle complete!";
    $("doneText").textContent = "You found " + found + " / " + n + (gaveUp ? "" : hints) + "." + matchLine();
    $("mixBtn").hidden = !board.picks.length;
    if (line === undefined) line = gaveUp ? null : countLine(setup.level);
    $("doneLine").textContent = line || "";
    $("doneLine").hidden = !line;
    $("changeBtn").textContent = setup.terms ? "Change terms" : "Change topics";
    $("changeBtn").hidden = !!setup.terms && !termPicker;
    $("done").hidden = false;
    refreshAsk();
    showOnly(null);
    updateProgress();
  }
  // During a question, the word just found shows its clue as found
  function giveUp() {
    const open = board.asking;
    board.asking = null;
    closeAsk();
    if (open) settleWord(open.i);
    board.words.forEach((w) => { if (!w.found) w.revealed = true; });
    renderOverlay();
    finish(true);
  }

  // ---------- Selection: tap, drag, keyboard ----------
  function tap(cell) {
    if (!pending) { pending = cell; paint(); return; }
    if (same(pending, cell)) { pending = null; paint(); return; }
    const p = pending; pending = null;
    submit(p, cell);
  }
  function cellFromPoint(x, y) {
    const e = document.elementFromPoint(x, y);
    const cell = e && e.closest ? e.closest(".cell") : null;
    if (!cell || !gridEl.contains(cell)) return null;
    return { r: Number(cell.dataset.r), c: Number(cell.dataset.c) };
  }
  gridEl.addEventListener("pointerdown", (e) => {
    if (!board || board.status !== "playing") return;
    const cell = cellFromPoint(e.clientX, e.clientY);
    if (!cell) return;
    if (board.asking) { e.preventDefault(); gridAsked = true; return; }
    e.preventDefault();
    gridEl.focus({ preventScroll: true });
    try { gridEl.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    cursor = cell;
    drag = { start: cell, end: cell, moved: false };
    paint(pending ? (lineCells(pending, cell) || [pending]) : [cell]);
  });
  gridEl.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const cell = cellFromPoint(e.clientX, e.clientY);
    if (!cell || same(cell, drag.end)) return;
    drag.end = cell; drag.moved = true; cursor = cell;
    paint(lineCells(drag.start, cell) || [drag.start]);
  });
  gridEl.addEventListener("pointerup", () => {
    if (!drag) return;
    const d = drag; drag = null;
    if (d.moved) { pending = null; if (same(d.start, d.end)) paint(); else submit(d.start, d.end); }
    else tap(d.start);
  });
  // On click, not on the press: a dialog opened by the press would take the click that follows
  let gridAsked = false;
  gridEl.addEventListener("click", () => { const g = gridAsked; gridAsked = false; if (g && board && board.asking) gridWaits(); });
  gridEl.addEventListener("pointercancel", () => { drag = null; paint(); });
  gridEl.addEventListener("keydown", (e) => {
    if (!board) return;
    const moves = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
    if (moves[e.key]) {
      e.preventDefault();
      const [dr, dc] = moves[e.key];
      cursor = { r: clamp(cursor.r + dr, 0, board.rows - 1), c: clamp(cursor.c + dc, 0, board.cols - 1) };
      if (pending) paint(lineCells(pending, cursor) || [pending]); else paint();
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (board.status !== "playing") return;
      if (board.asking) { gridWaits(); return; }
      tap({ r: cursor.r, c: cursor.c });
      if (pending) say("Start letter set. Move to the last letter and press Enter.");
    } else if (e.key === "Escape") { pending = null; paint(); }
  });

  // ---------- Finished panel and empty card ----------
  // Play again: a new board with the same setup. It never asks: the board is finished, so there's
  // no progress to lose.
  $("againBtn").addEventListener("click", () => { if (board && board.status !== "playing") newBoard(); });
  // Change topics opens the topic picker (its confirmChange asks only with progress, so not here);
  // with a term list, Change terms opens the term picker (changeTerms)
  function changeSource() { if (setup.terms) changeTerms(); else picker.open(); }
  $("changeBtn").addEventListener("click", changeSource);
  $("emptyBtn").addEventListener("click", changeSource);

  // ---------- Hints ----------
  // The hint menu isn't a ui.js popover, so APPSYCH_UI.pause doesn't count it (nothing here runs
  // on a clock).
  const menu = $("hintMenu");
  let menuFor = -1, menuBtn = null;
  function openHintMenu(btn) {
    const i = Number(btn.dataset.i), w = board.words[i];
    menuFor = i; menuBtn = btn;
    $("hintMenuTitle").textContent = "Hint for clue " + (i + 1);
    const t = $("hmTerm"), b = $("hmBox");
    t.disabled = w.termHint; t.textContent = w.termHint ? "Term shown" : "Show the term";
    b.disabled = !!w.box; b.textContent = w.box ? "Area shown" : "Show where it is";
    menu.hidden = false;
    btn.setAttribute("aria-expanded", "true");
    placeHintMenu();
    (t.disabled ? b : t).focus({ preventScroll: true });
  }
  // Under the button (above it near the bottom of the window). It follows the button when the page
  // or the clues list scrolls (clicking a button scrolls it into view, so closing on scroll would close the menu as it
  // opens) and closes once the button leaves the window.
  function placeHintMenu() {
    if (menu.hidden || !menuBtn) return;
    const r = menuBtn.getBoundingClientRect(), mw = menu.offsetWidth, mh = menu.offsetHeight;
    if (r.bottom < 0 || r.top > window.innerHeight) { closeHintMenu(); return; }
    let top = r.bottom + 8;
    if (top + mh > window.innerHeight - 8) top = Math.max(8, r.top - mh - 8);
    menu.style.top = top + "px";
    menu.style.left = Math.max(8, Math.min(window.innerWidth - mw - 8, r.right - mw)) + "px";
  }
  // refocus: back to the hint button, or to the clue once both hints are used (the button is then
  // disabled), so update the clue before closing
  function closeHintMenu(refocus) {
    if (menu.hidden) return;
    menu.hidden = true;
    sinkSoon();
    if (menuBtn) {
      menuBtn.setAttribute("aria-expanded", "false");
      if (refocus) {
        if (menuBtn.disabled || menuBtn.hidden) { const li = menuBtn.closest(".clue"); if (li) { li.tabIndex = -1; li.focus(); } }
        else menuBtn.focus();
      }
    }
    menuFor = -1; menuBtn = null;
  }
  $("clues").addEventListener("click", (e) => {
    const btn = e.target.closest(".hint-btn");
    if (!btn || btn.disabled || !board || board.status !== "playing" || board.asking) return;
    e.stopPropagation();
    if (menuFor === Number(btn.dataset.i)) { closeHintMenu(true); return; }
    closeHintMenu();
    openHintMenu(btn);
  });
  document.addEventListener("click", (e) => { if (!menu.hidden && !menu.contains(e.target)) closeHintMenu(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !menu.hidden) { e.preventDefault(); closeHintMenu(true); } });
  // Tabbing out of the menu closes it
  menu.addEventListener("focusout", (e) => { if (e.relatedTarget && !menu.contains(e.relatedTarget)) closeHintMenu(); });
  window.addEventListener("scroll", placeHintMenu, true);
  window.addEventListener("resize", placeHintMenu);
  $("hmTerm").addEventListener("click", () => {
    const i = menuFor, w = board.words[i];
    w.termHint = true; board.hintsUsed++;
    updateClue(i, true); updateProgress(); closeHintMenu(true); saveBoard();
    say("Hint: the term is " + w.term + ".");
  });
  $("hmBox").addEventListener("click", () => {
    const i = menuFor, w = board.words[i];
    const rs = w.cells.map((p) => p.r), cs = w.cells.map((p) => p.c);
    // 1 to 3 cells on each side, clipped to the board. Not part of the board code, so Math.random.
    const pad = () => 1 + Math.floor(Math.random() * 3);
    w.box = {
      r0: Math.max(0, Math.min.apply(null, rs) - pad()), r1: Math.min(board.rows - 1, Math.max.apply(null, rs) + pad()),
      c0: Math.max(0, Math.min.apply(null, cs) - pad()), c1: Math.min(board.cols - 1, Math.max.apply(null, cs) + pad())
    };
    board.hintsUsed++;
    updateClue(i); updateProgress(); renderOverlay(); closeHintMenu(true); saveBoard();
    say("Hint: term " + (i + 1) + " is inside the box marked " + (i + 1) + ".");
    // When the board is out of view (phones: it's above the clues), bring the box into view
    const g = $("gridWrap").getBoundingClientRect();
    if (g.bottom < 0 || g.top > window.innerHeight) {
      $("board").scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    }
  });

  // ---------- Give up ----------
  $("giveUpBtn").addEventListener("click", () => {
    if (!board || board.status !== "playing") return;
    UI.confirm({ title: "Give up?", text: "The remaining words will be shown and this puzzle will end.", ok: "Show answers",
      onAnswer: (yes) => { if (yes) giveUp(); } });
  });

  // ---------- Setup dialog ----------
  const presetsEl = $("presets");
  PRESETS.concat([{ id: "custom", label: "Custom" }]).forEach((p) => {
    const b = el("button", "preset");
    b.type = "button"; b.dataset.preset = p.id;
    b.setAttribute("aria-pressed", "false");
    b.append(document.createTextNode(p.label), el("small", null, p.w ? p.w + "×" + p.h : "Your size"));
    presetsEl.appendChild(b);
  });

  const draftPreview = () => draft.topics && draft.topics.preview;
  // The longest chosen term's letters (0 without a list): the board's longest side can't be shorter
  const listLongest = () => (draft.terms ? longestOf(listTerms(draft.terms)) : 0);
  // A side's range: 10 to 45, within 1.5:1 of the other side, and at least the longest chosen term
  // when the other side is shorter than it. The minimum can come out above the maximum (a ?terms=
  // link with a board smaller than its longest term); setField then leaves that side as it is.
  function sideLimits(other, need) {
    let lo = Math.max(SIDE_MIN, Math.ceil(other / RATIO));
    const hi = Math.min(SIDE_MAX, Math.floor(other * RATIO));
    if (need > other) lo = Math.max(lo, need);
    return [lo, hi];
  }
  function countRange() {
    const all = poolFor(draft, draftPreview());
    const fit = all.filter((t) => fitsBoard(t, draft.w, draft.h)).length;
    return { lo: COUNT_MIN, hi: Math.max(COUNT_MIN, Math.min(maxTerms(draft.w, draft.h), fit)), fit, all: all.length };
  }
  function clampCount() { const r = countRange(); draft.count = clamp(draft.count, r.lo, r.hi); }

  function renderSetup() {
    $("levelSeg").querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.level === draft.level)));
    $("levelNote").textContent = LEVELS[draft.level].note;
    const need = listLongest();
    presetsEl.querySelectorAll(".preset").forEach((b) => {
      const p = PRESETS.find((x) => x.id === b.dataset.preset);
      b.setAttribute("aria-pressed", String(b.dataset.preset === draft.preset));
      b.disabled = !!p && Math.max(p.w, p.h) < need;
    });
    $("customRow").hidden = draft.preset !== "custom";
    $("wIn").value = draft.w; $("hIn").value = draft.h;
    const wl = sideLimits(draft.h, need), hl = sideLimits(draft.w, need);
    const stepBtn = (k, d) => $("setup").querySelector('[data-step="' + k + ":" + d + '"]');
    stepBtn("w", -1).disabled = draft.w <= wl[0]; stepBtn("w", 1).disabled = draft.w >= wl[1];
    stepBtn("h", -1).disabled = draft.h <= hl[0]; stepBtn("h", 1).disabled = draft.h >= hl[1];
    const narrow = window.innerWidth < 600 && Math.max(draft.w, draft.h) > 20;
    $("sizeNote").textContent = [
      draft.preset === "custom" ? "Each side runs from 10 to 45, and the long side is at most 1.5 times the short side." : "",
      need > SIDE_MIN ? "The longest chosen term has " + need + " letters, so smaller sizes are off." : "",
      narrow ? "Boards this big are hard to play on a phone; they're meant for big screens and printing." : ""
    ].filter(Boolean).join(" ");
    const r = countRange();
    $("countIn").value = draft.count;
    stepBtn("count", -1).disabled = draft.count <= r.lo;
    stepBtn("count", 1).disabled = draft.count >= r.hi;
    $("countNote").textContent = r.fit < COUNT_MIN
      ? "Only " + r.fit + " of these terms fit a " + draft.w + "×" + draft.h + " board. A puzzle needs at least 3."
      : "From 3 to " + r.hi + " for this board. " + (draft.terms
        ? "Your list has " + plural(r.all, "term", "terms") + (r.fit < r.all ? " (" + r.fit + " fit)" : "") + "."
        : "Your topics have " + plural(r.fit, "term", "terms") + " that fit" + (r.fit < r.all ? " (" + r.all + " in all)" : "") + ".");
    $("hintsSeg").querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String((b.dataset.hints === "on") === draft.hints)));
    $("matchSeg").querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String((b.dataset.match === "on") === draft.match)));
    $("srcLabel").textContent = draft.terms
      ? "Chosen terms: " + plural(draft.terms.length, "term", "terms")
      : "Topics: " + sourceLabel(draft, draftPreview()) + " · " + plural(r.all, "term", "terms");
    $("srcTopicsBtn").hidden = !!draft.terms;
    $("srcTermsBtn").hidden = !termPicker;
    $("srcTermsBtn").textContent = draft.terms ? "Change terms…" : "Choose terms…";
    $("srcUseTopicsBtn").hidden = !draft.terms;
    $("startBtn").disabled = r.fit < COUNT_MIN;
  }

  function openSetup() {
    closeHintMenu();
    draft = Object.assign({}, setup, { terms: setup.terms && setup.terms.slice(), topics: null });
    setupOpen = true; startPressed = false;
    $("titleIn").value = draft.title;
    $("titleErr").hidden = true; $("titleIn").removeAttribute("aria-invalid");
    clampCount();
    renderSetup();
    UI.openModal("setup", { onClose: afterSetup });
  }
  // Start puzzle asks (if there's progress) only after the dialog has closed; Cancel, Esc, ✕ and
  // the backdrop change nothing, including topics picked in the dialog. Those apply through the
  // picker's proceed with applyingFromSetup set, so its onChange doesn't deal a board first.
  function afterSetup() {
    setupOpen = false;
    if (!startPressed) { draft = null; return; }
    const d = draft; draft = null;
    const go = () => {
      if (d.topics) { applyingFromSetup = true; d.topics.proceed(); applyingFromSetup = false; }
      setup = normSetup(d);
      saveSetup();
      newBoard();
      gridEl.focus({ preventScroll: true });
    };
    if (hasProgress()) {
      UI.confirm({ title: "Start a new puzzle?", text: lostText(), ok: "New puzzle",
        onAnswer: (yes) => { if (yes) go(); } });
    } else go();
  }
  $("newBtn").addEventListener("click", openSetup);
  $("setup").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b || !draft) return;
    if (b.dataset.level) { draft.level = b.dataset.level; renderSetup(); }
    else if (b.dataset.hints) { draft.hints = b.dataset.hints === "on"; renderSetup(); }
    else if (b.dataset.match) { draft.match = b.dataset.match === "on"; renderSetup(); }
    else if (b.dataset.preset) {
      draft.preset = b.dataset.preset;
      const p = PRESETS.find((x) => x.id === b.dataset.preset);
      // A preset sets its default count (with a list, the list's length; clampCount caps it)
      if (p) { draft.w = p.w; draft.h = p.h; draft.count = draft.terms ? draft.terms.length : p.def; }
      clampCount(); renderSetup();
    } else if (b.dataset.step) {
      const [k, d] = b.dataset.step.split(":");
      setField(k, draft[k] + Number(d));
    }
  });
  function setField(k, v) {
    if (isNaN(v)) { renderSetup(); return; }
    // A side whose range is empty (a link's board smaller than its longest term) stays as it is
    const need = listLongest();
    if (k === "w") { const l = sideLimits(draft.h, need); if (l[0] <= l[1]) draft.w = clamp(v, l[0], l[1]); }
    if (k === "h") { const l = sideLimits(draft.w, need); if (l[0] <= l[1]) draft.h = clamp(v, l[0], l[1]); }
    if (k === "count") draft.count = v;
    clampCount();
    renderSetup();
  }
  ["wIn", "hIn", "countIn"].forEach((id) => $(id).addEventListener("change", () => {
    if (!draft) return;
    setField(id === "wIn" ? "w" : id === "hIn" ? "h" : "count", parseInt($(id).value, 10));
  }));
  $("titleIn").addEventListener("input", () => {
    if (!draft) return;
    $("titleErr").hidden = true; $("titleIn").removeAttribute("aria-invalid");
  });
  $("startBtn").addEventListener("click", () => {
    draft.title = cleanTitle($("titleIn").value);
    if (titleBlocked(draft.title)) {
      $("titleErr").hidden = false; $("titleIn").setAttribute("aria-invalid", "true"); $("titleIn").focus();
      return;
    }
    startPressed = true;
    UI.closeModal("setup");
  });
  // The picker opens on top of the setup dialog, from the topics picked there so far
  $("srcTopicsBtn").addEventListener("click", () => picker.open(draftPreview() && draftPreview().sel));
  // The term picker opens on top of the setup dialog. It lists every playable term in the course
  // and the terms already chosen (its sidebar narrows them by unit), starting from the topics (the
  // ones picked in the dialog, if any); with All topics, from the chosen terms' topics instead, so
  // the whole bank isn't checked. Items must be TERMS entries (with w): the tag reads the letter
  // count from them.
  function openTermPicker(s, pre, onDone) {
    const course = UI.course.get();
    const inCourse = TERMS.filter((t) => TOPICS.termInCourse(TOPICS.getTerm(t.id), course));
    const items = inCourse.concat(listTerms(s.terms || [])).filter((t) => listable(t.id));
    const label = pre ? pre.label : picker.label();
    let start = null;
    if (label !== "All topics") {
      start = pre ? { view: pre.sel.mode === "ced" ? "ced" : "groups", ids: Array.from(pre.sel.ids) } : picker.topics();
    }
    termPicker.open({
      items, chosen: s.terms || [], start,
      intro: "Check units or topics to list their terms, then pick the terms for this puzzle. The number is each term's letter count.",
      onDone
    });
  }
  $("srcTermsBtn").addEventListener("click", () => {
    if (!termPicker || !draft) return;
    openTermPicker(draft, draftPreview(), (ids) => { if (!draft) return; applyList(draft, ids); renderSetup(); });
  });
  // Change terms outside the setup dialog (the finished panel's and the empty card's button): a
  // changed list deals a new board with the rest of the setup kept, asking first (after the picker
  // has closed) only when there's progress. An unchanged list changes nothing while a board shows;
  // on the empty card it's applied, so a board too small for the list (from a link) grows to fit.
  function changeTerms() {
    if (!termPicker || setupOpen) return;
    openTermPicker(setup, null, (ids) => {
      if (board && setup.terms && ids.join(",") === setup.terms.join(",")) return;
      const go = () => {
        const s = Object.assign({}, setup);
        applyList(s, ids);
        setup = normSetup(s);
        newBoard();
      };
      if (!hasProgress()) { go(); return; }
      UI.confirm({ title: "Change terms?", text: lostText(), ok: "Change terms", onAnswer: (yes) => { if (yes) go(); } });
    });
  }
  $("srcUseTopicsBtn").addEventListener("click", () => {
    if (!draft) return;
    draft.terms = null;
    clampCount(); renderSetup();
    $("srcTopicsBtn").focus();
  });
  // A new list: the count becomes the list's length (up to the board's maximum), and a board too
  // small for the longest chosen term grows to the smallest preset that holds it, or past Large to
  // a custom board as wide as the term and at least as tall as Large (45×30 for the longest)
  function applyList(s, ids) {
    s.terms = ids;
    const need = longestOf(listTerms(ids));
    if (Math.max(s.w, s.h) < need) {
      const p = PRESETS.find((x) => Math.max(x.w, x.h) >= need), big = PRESETS[PRESETS.length - 1];
      if (p) { s.w = p.w; s.h = p.h; }
      else { s.w = need; s.h = Math.max(big.h, Math.ceil(need / RATIO)); }
      s.preset = presetFor(s.w, s.h);
    }
    s.count = clamp(ids.length, COUNT_MIN, maxTerms(s.w, s.h));
    if (s === draft) clampCount();
  }
  // A course change while the dialog is open drops the topics picked in it (proceed would refuse them)
  UI.course.onChange(() => { if (setupOpen && draft) { draft.topics = null; clampCount(); renderSetup(); } else renderDev(); });

  // ---------- Printing ----------
  // The print icon opens #printOpts; its Print button saves the options ("word-search.print") and
  // prints from onClose. Every print (the icon's or Ctrl+P) builds #printSheet first in onBefore
  // from the board on screen, clean (no found words or hints), and the saved options. The sheet is
  // a set of US Letter pages (.ps-page, 8.5 × 11in with 0.25in padding; @page has no margin, so
  // Chrome adds no address or date lines). Grid letters are at most 12pt (18pt in large print): a
  // bigger board isn't easier to read, so the space goes to the clues. Fit, measured in an
  // off-screen copy at print size:
  //   layout B: the board, then the clues below in columns; clues shrink from 9pt to a 7pt floor
  //     while the board keeps squares of at least 0.22in (or the page's full width, if smaller).
  //     When 9pt fits, the clues grow up to 11pt as long as the board stays the same size;
  //   layout A: the clues also fill the strip beside the board (square boards leave room there);
  //   past that, the board gets the page and the clues go on the next page(s).
  // The word bank (alphabetical, terms as written) goes after the clues. The answer key is its own
  // page(s), laid out the same way, with each word outlined and numbered and each clue's term.
  // Large print: 12pt clues (11pt floor) in three columns, squares of at least 0.3in.
  // Answer blanks: a line before each clue, as long as its term needs in handwriting; one longer
  // than the column goes on to a second line. The key writes the term on the line.
  // Class set (versions > 1): sheet 1 is the board on screen, the rest are its next versions
  // (versionOf). They differ only in letters, so the fit is worked out once and the pages are
  // copied with each version's grid, number and code. The keys come together at the end.
  const PRINT_KEY = "word-search.print", PRINT_VERSION = 1;
  // versions: puzzles in the class set (a number; the rest are on / off). An option added later
  // needs no new PRINT_VERSION: a save without it uses the default
  const PRINT_DEFAULTS = { bank: false, key: false, name: true, lines: false, large: false, blanks: false, versions: 1 };
  const VERSIONS_MAX = 40;
  const IN = 96, PT = 96 / 72, CONTENT_W = 8 * IN, CLUE_GAP = 0.2 * IN;
  // sMax: the square whose letters are 12pt (18pt in large print), from the letter-to-square ratios
  // in style.css (.ps-grid text .6, .ps-large .62)
  const SHEET = {
    normal: { fonts: [9, 8.5, 8, 7.5, 7], grow: [11, 10.5, 10, 9.5], cols: 4, sMin: 0.22 * IN, sMax: 12 / 0.6 * PT },
    large:  { fonts: [12, 11], grow: [], cols: 3, sMin: 0.3 * IN, sMax: 18 / 0.62 * PT }
  };
  // An answer blank's length in px: room for handwriting about twice the size of 9pt print
  const blankLength = (term) => Math.max(0.8, term.length * 0.13 + 0.3) * IN;
  const columnW = (z) => (CONTENT_W - (z.cols - 1) * CLUE_GAP) / z.cols;
  // The blank as one or more lines of the clue column: full lines, then what's left over, dropped
  // when it's too short to write on (under half an inch)
  function blankLines(term, z) {
    const full = Math.floor(columnW(z) - 1.6 * (z.grow[0] || z.fonts[0]) * PT);   // less the number's 1.6em (.ps-clues li)
    const out = [];
    let left = blankLength(term);
    while (left > full) { out.push(full); left -= full; }
    if (left >= 0.5 * IN || !out.length) out.push(left);
    return out;
  }
  const DIRECTIONS = {
    easy: "Words run left to right and top to bottom.",
    medium: "Words run left to right, top to bottom and diagonally from left to right.",
    hard: "Words run in every direction, including backward."
  };
  const SITE_ADDRESS = "ap-psychlab.github.io/review/word-search/";
  function printOpts() {
    const v = UI.store.get(PRINT_KEY, null), o = Object.assign({}, PRINT_DEFAULTS);
    if (v && v.version === PRINT_VERSION) Object.keys(PRINT_DEFAULTS).forEach((k) => { if (typeof v[k] === typeof o[k]) o[k] = v[k]; });
    o.versions = Number.isInteger(o.versions) ? clamp(o.versions, 1, VERSIONS_MAX) : 1;
    return o;
  }
  let printDraft = null, printGo = false;
  function renderPrintOpts() {
    document.querySelectorAll("#printOpts [data-opt]").forEach((g) => g.querySelectorAll("button")
      .forEach((b) => b.setAttribute("aria-pressed", String((b.dataset.v === "on") === printDraft[g.dataset.opt]))));
    const n = printDraft.versions;
    $("versionsIn").value = n;
    document.querySelectorAll("#printOpts [data-versions]").forEach((b) => { b.disabled = b.dataset.versions === "1" ? n >= VERSIONS_MAX : n <= 1; });
  }
  function setVersions(n) {
    if (!printDraft) return;
    if (Number.isInteger(n)) printDraft.versions = clamp(n, 1, VERSIONS_MAX);
    renderPrintOpts();
  }
  document.querySelectorAll("#printOpts [data-versions]").forEach((b) =>
    b.addEventListener("click", () => setVersions(printDraft.versions + Number(b.dataset.versions))));
  $("versionsIn").addEventListener("change", () => setVersions(parseInt($("versionsIn").value, 10)));
  document.querySelectorAll("#printOpts [data-opt]").forEach((g) => g.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b || !printDraft) return;
    printDraft[g.dataset.opt] = b.dataset.v === "on";
    renderPrintOpts();
  }));
  UI.print.onRequest(() => {
    closeHintMenu();
    printDraft = printOpts();
    renderPrintOpts();
    $("printEmpty").hidden = !!board;
    $("printGo").disabled = !board;
    UI.openModal("printOpts", { onClose: () => { if (printGo) { printGo = false; window.print(); } } });
  });
  $("printGo").addEventListener("click", () => {
    UI.store.set(PRINT_KEY, Object.assign({ version: PRINT_VERSION }, printDraft));
    printGo = true;
    UI.closeModal("printOpts");
  });
  // With no board (the empty card) there's no sheet, and the page prints as it is
  UI.print.onBefore(() => buildPrintSheet());

  const svgNS = "http://www.w3.org/2000/svg";
  // The grid as SVG in square units (1 per letter), scaled by fitPage
  function sheetGrid(o, key, b) {
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("class", "ps-grid");
    svg.setAttribute("viewBox", "0 0 " + b.cols + " " + b.rows);
    svg.setAttribute("preserveAspectRatio", "xMidYMid meet");
    if (o.lines) {
      const path = [];
      for (let c = 0; c <= b.cols; c++) path.push("M" + c + " 0V" + b.rows);
      for (let r = 0; r <= b.rows; r++) path.push("M0 " + r + "H" + b.cols);
      svg.appendChild(svgEl("path", { class: "ps-lines", d: path.join("") }));
    }
    if (key) {
      b.words.forEach((w, i) => {
        const a = w.cells[0], z = w.cells[w.cells.length - 1];
        const x0 = a.c + 0.5, y0 = a.r + 0.5, x1 = z.c + 0.5, y1 = z.r + 0.5;
        const len = Math.hypot(x1 - x0, y1 - y0), th = 0.8, ang = Math.atan2(y1 - y0, x1 - x0);
        svg.appendChild(svgEl("rect", { class: "ps-answer", x: -th / 2, y: -th / 2, width: len + th, height: th, rx: th / 2,
          transform: "translate(" + x0 + " " + y0 + ") rotate(" + ang * 180 / Math.PI + ")" }));
        w._badge = { x: x0 - Math.cos(ang) * th / 2, y: y0 - Math.sin(ang) * th / 2, n: i + 1 };
      });
    }
    for (let r = 0; r < b.rows; r++) for (let c = 0; c < b.cols; c++) {
      const t = svgEl("text", { x: c + 0.5, y: r + 0.5 });
      t.textContent = b.letters[r][c];
      svg.appendChild(t);
    }
    if (key) b.words.forEach((w) => {
      const m = w._badge;
      svg.appendChild(svgEl("circle", { class: "ps-badge", cx: m.x, cy: m.y, r: 0.3 }));
      const t = svgEl("text", { class: "ps-badge-n", x: m.x, y: m.y });
      t.textContent = String(m.n);
      svg.appendChild(t);
      delete w._badge;
    });
    return svg;
  }
  function sheetItems(o, z, clues, key) {
    return board.words.map((w, i) => {
      const li = el("li");
      const body = el("span", "ps-c");
      if (key) {
        const term = el("b", o.blanks ? "ps-fill" : null, w.term);
        if (o.blanks) term.style.minWidth = "min(100%, " + blankLength(w.term) + "px)";
        body.append(term, document.createTextNode(" " + clues[i]));
      } else {
        if (o.blanks) blankLines(w.term, z).forEach((px) => {
          const line = el("span", "ps-blank-line");
          line.style.width = px + "px";
          body.append(line, document.createTextNode(" "));
        });
        body.appendChild(document.createTextNode(clues[i]));
      }
      li.append(el("span", "ps-n", String(i + 1)), body);
      return li;
    });
  }
  function sheetPage(o, opt) {
    const page = el("section", "ps-page");
    const head = el("header", "ps-head");
    const top = el("div", "ps-head-top");
    top.appendChild(el("h1", "ps-title", opt.title));
    if (opt.nameLine) {
      const nm = el("div", "ps-name");
      [["Name", "w-name"], ["Date", "w-date"], ["Period", "w-period"]].forEach(([t, cls]) =>
        nm.append(el("span", null, t), el("span", "ps-line " + cls)));
      top.appendChild(nm);
    }
    head.appendChild(top);
    if (opt.meta) head.appendChild(el("p", "ps-meta", opt.meta));
    page.appendChild(head);
    if (opt.grid) {
      const main = el("div", "ps-main");
      main.append(opt.grid, el("ol", "ps-clues ps-side"));
      page.appendChild(main);
    }
    page.appendChild(el("ol", "ps-clues ps-below"));
    page.appendChild(el("footer", "ps-foot", SITE_ADDRESS + " · Board " + codeText(board)));
    return page;
  }
  const overflows = (page) => page.scrollHeight > page.clientHeight + 1;
  // Lays out a page that has the board: layout B, then A; false when the clues need another page
  function fitPage(page, items, z, bank) {
    const main = page.querySelector(".ps-main"), svg = main.querySelector(".ps-grid");
    const side = main.querySelector(".ps-side"), below = page.querySelector(".ps-below");
    const minS = Math.min(z.sMin, CONTENT_W / board.cols);
    const colW = columnW(z);
    const setSize = (s) => { svg.style.width = board.cols * s + "px"; svg.style.height = board.rows * s + "px"; };
    const putSide = (k) => { items.forEach((li, i) => (i < k ? side : below).appendChild(li)); side.hidden = k === 0; };
    if (bank) page.insertBefore(bank, page.querySelector(".ps-foot"));
    // Layout B at one clue size: the board's square, or 0 if it doesn't fit
    const tryB = (f) => {
      page.style.setProperty("--ps-size", f + "pt");
      main.classList.remove("ps-a"); main.style.height = ""; main.style.flex = ""; putSide(0); setSize(0);
      const s = Math.min(CONTENT_W / board.cols, main.getBoundingClientRect().height / board.rows, z.sMax);
      return !overflows(page) && s >= minS ? s : 0;
    };
    for (const f of z.fonts) {
      let s = tryB(f), font = f;
      if (!s) continue;
      if (f === z.fonts[0]) {                // room to spare: the biggest clues that leave the board as it is
        font = z.grow.find((g) => tryB(g) >= s - 0.01) || f;
        s = tryB(font);
      }
      setSize(s); main.style.flex = "none";
      return { layout: "B", font, s };
    }
    main.classList.add("ps-a");
    for (const f of z.fonts) {               // layout A
      page.style.setProperty("--ps-size", f + "pt");
      for (let s = Math.min((CONTENT_W - colW - CLUE_GAP) / board.cols, z.sMax); s >= minS; s *= 0.97) {
        const h = board.rows * s;
        setSize(s); main.style.height = h + "px";
        side.style.width = (CONTENT_W - board.cols * s - CLUE_GAP) + "px";
        let lo = 0, hi = items.length;     // the most clues the strip holds
        while (lo < hi) { const m = (lo + hi + 1) >> 1; putSide(m); if (side.scrollHeight <= h + 1) lo = m; else hi = m - 1; }
        putSide(lo);
        if (lo > 0 && !overflows(page)) return { layout: "A", font: f, s, side: lo };
      }
    }
    // The board takes the page; the clues and the word bank move on
    main.classList.remove("ps-a"); main.style.height = ""; putSide(0);
    items.forEach((li) => li.remove());
    if (bank) bank.remove();
    page.style.setProperty("--ps-size", z.fonts[0] + "pt");
    setSize(Math.min(CONTENT_W / board.cols, main.getBoundingClientRect().height / board.rows, z.sMax));
    main.style.flex = "none";
    return null;
  }
  // Clues (and the bank) on as many clue pages as they need, at the first size
  function cluePages(sheet, items, z, bank, opt) {
    let rest = items.slice();
    while (rest.length || bank) {
      const page = sheetPage(null, { title: opt.title, meta: opt.meta });
      page.classList.add("ps-clue-page");
      page.style.setProperty("--ps-size", z.fonts[0] + "pt");
      sheet.appendChild(page);
      const below = page.querySelector(".ps-below");
      rest.forEach((li) => below.appendChild(li));
      let k = rest.length;
      if (overflows(page)) {
        let lo = 1, hi = rest.length;
        while (lo < hi) {
          const m = (lo + hi + 1) >> 1;
          rest.forEach((li, i) => { if (i < m) below.appendChild(li); else li.remove(); });
          if (overflows(page)) hi = m - 1; else lo = m;
        }
        k = lo;
        rest.forEach((li, i) => { if (i < k) below.appendChild(li); else li.remove(); });
      }
      rest = rest.slice(k);
      if (!rest.length && bank) {
        page.insertBefore(bank, page.querySelector(".ps-foot"));
        if (overflows(page) && k) { bank.remove(); continue; }
        bank = null;
      }
    }
  }
  function sheetSet(sheet, o, z, key, clues) {
    const title = (key ? "Answer key: " : "") + (setup.title || "Word Search");
    const n = board.words.length;
    const meta = [LEVELS[setup.level].label, board.cols + "×" + board.rows, plural(n, "term", "terms"), sourceLabel(setup)].join(" · ") +
      ". " + DIRECTIONS[setup.level] + " Spaces and punctuation are left out.";
    const page = sheetPage(o, { title, meta, nameLine: o.name && !key, grid: sheetGrid(o, key, board) });
    sheet.appendChild(page);
    const items = sheetItems(o, z, clues, key);
    let bank = null;
    if (o.bank && !key) {
      bank = el("p", "ps-bank");
      bank.append(el("b", null, "Word bank: "), document.createTextNode(board.words.map((w) => w.term)
        .sort((a, b) => a.localeCompare(b)).join(", ")));
    }
    const fit = fitPage(page, items, z, bank);
    if (!fit) cluePages(sheet, items, z, bank, { title: title + " (continued)", meta: null });
    return fit;
  }
  // A class set from the fitted pages of the board on screen: the same pages for each version, with
  // its own grid, number and code
  function sheetVersions(pages, o, key, boards) {
    const n = boards.length, title = setup.title || "Word Search";
    return boards.map((b, i) => pages.map((from, k) => {
      const page = i ? from.cloneNode(true) : from;
      const old = page.querySelector(".ps-grid");
      if (i && old) {
        const svg = sheetGrid(o, key, b);
        svg.style.cssText = old.style.cssText;
        old.replaceWith(svg);
      }
      const num = "Puzzle " + (i + 1) + " of " + n;
      if (key) page.querySelector(".ps-title").textContent = "Answer key, puzzle " + (i + 1) + ": " + title + (k ? " (continued)" : "");
      page.querySelector(".ps-foot").replaceChildren(el("b", null, num), document.createTextNode(" · Board " + codeText(b) + " · " + SITE_ADDRESS));
      return page;
    }));
  }
  // The boards of a class set: the one on screen, then its next versions. Kept while the board on
  // screen is the same, since a page can be built twice for one print (?dev, then the print itself)
  let versionCache = { of: null, list: [] };
  function setBoards(n) {
    if (versionCache.of !== board) versionCache = { of: board, list: [board] };
    const list = versionCache.list;
    while (list.length < n) list.push(versionOf(board, board.version + list.length) || board);
    return list.slice(0, n);
  }
  // Builds #printSheet; returns what was fitted, for scripted checks and ?dev
  function buildPrintSheet() {
    const sheet = $("printSheet");
    sheet.textContent = "";
    document.body.classList.toggle("has-sheet", !!board);
    if (!board) return null;
    const o = printOpts(), z = o.large ? SHEET.large : SHEET.normal;
    let clues = board.words.map((w) => w.clue);
    if (DEV && PV.longClues === "on") {
      const longest = BANK.map((t) => (t.clue || "").trim()).filter(Boolean).sort((a, b) => b.length - a.length);
      clues = clues.map((c, i) => longest[i] || c);
    }
    const wasHidden = sheet.hidden;
    sheet.hidden = false;
    sheet.classList.add("measuring");
    sheet.classList.toggle("ps-large", o.large);
    const out = { puzzle: sheetSet(sheet, o, z, false, clues) };
    const pages = Array.from(sheet.children);
    if (o.key) out.key = sheetSet(sheet, o, z, true, clues);
    const keyPages = Array.from(sheet.children).slice(pages.length);
    if (o.versions > 1) {
      const boards = setBoards(o.versions);
      const sets = sheetVersions(pages, o, false, boards);
      // Printed on both sides, a puzzle of three pages would end on the next puzzle's front: a
      // blank page keeps every puzzle starting on its own sheet of paper
      if (pages.length > 1 && pages.length % 2) sets.forEach((p) => p.push(el("section", "ps-page ps-blank")));
      const keys = keyPages.length ? sheetVersions(keyPages, o, true, boards) : [];
      sheet.replaceChildren(...sets.flat(), ...keys.flat());
    }
    out.pages = sheet.children.length;
    sheet.classList.remove("measuring");
    sheet.hidden = wasHidden;
    return out;
  }

  // ---------- Developer tools (?dev) ----------
  function renderSizes() {
    const out = $("sizes");
    out.hidden = PV.sizes !== "on" || !sizeInfo;
    if (out.hidden) return;
    const z = sizeInfo;
    const layout = !z.twoCols ? "stacked (under 1000px)" : z.below ? "clues below" : "clues beside";
    out.innerHTML = "";
    [["Window", window.innerWidth + " × " + window.innerHeight],
     ["Board", board.cols + " × " + board.rows],
     ["Square", z.tile + "px"],
     ["Letters", z.font + "px (" + Math.round(z.font / z.tile * 100) + "%)"],
     ["Layout", layout],
     ["Limited by", z.limit]].concat(z.twoCols && z.below ? [["Beside would be", z.besideFont + "px letters"]] : [])
      .forEach(([k, v]) => { const p = el("p"); p.append(el("span", null, k), el("b", null, v)); out.appendChild(p); });
  }
  // ?dev "Show print sheet": the sheet under the page, rebuilt on each change
  function devSheet() {
    const on = PV.sheet === "on" && !!board;
    if (on) buildPrintSheet();
    $("printSheet").hidden = !on;
    document.body.classList.toggle("show-sheet", on);
  }
  function renderDev() {
    if (!DEV) return;
    if (PV.sheet === "on") devSheet();
    $("linkOut").textContent = location.pathname.replace(/^.*\/review\//, ".../review/") + "?" + linkParams().join("&");
    const b = lastDeal;
    if (!b) { $("dealOut").textContent = ""; return; }
    if (b.empty) { $("dealOut").textContent = "code " + b.code + " · empty: " + b.fit + " terms fit."; return; }
    if (b.restored) { $("dealOut").textContent = "code " + b.code + " · " + b.cols + "×" + b.rows + " · restored from this device (" + b.status + ")."; return; }
    const longest = b.words.reduce((m, w) => Math.max(m, w.w.length), 0);
    $("dealOut").textContent = "code " + b.code + " · " + b.cols + "×" + b.rows + " · placed " + b.words.length + " of " +
      Math.min(b.requested, maxTerms(b.cols, b.rows)) + " (" + b.fit + " fit) · across " + b.stats.types.H + ", down " +
      b.stats.types.V + ", diagonal " + b.stats.types.D + " · longest " + longest + " letters · " + b.stats.ms + " ms, " +
      b.stats.attempts + " attempt(s) · filler rerolled " + b.stats.rerolls +
      (b.stats.fails.length ? " · layouts dropped for blocked words across terms: " + b.stats.fails.length : "");
  }
  if (DEV) {
    $("devCard").hidden = false;
    document.querySelectorAll("[data-pv]").forEach((g) => {
      const k = g.dataset.pv;
      g.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(String(PV[k]) === x.dataset.v)));
      g.addEventListener("click", (e) => {
        const btn = e.target.closest("button");
        if (!btn) return;
        const v = btn.dataset.v;
        PV[k] = isNaN(Number(v)) ? v : Number(v);
        g.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x === btn)));
        if (k === "darkHl") document.documentElement.setAttribute("data-hl", PV.darkHl);
        if (k === "dirs") paint();
        if (k === "longClues" || k === "sheet") devSheet();
        sizeBoard();
        renderSizes();
      });
    });
    const quick = $("quick");
    PRESETS.concat([{ id: "max", label: "45×30, 60 terms", w: 45, h: 30, def: 60, extra: true }]).forEach((p) => {
      const b = el("button", "btn ghost", p.extra ? p.label : p.label + " " + p.w + "×" + p.h + ", " + p.def);
      b.type = "button";
      b.addEventListener("click", () => {
        const count = setup.terms ? clamp(setup.terms.length, COUNT_MIN, maxTerms(p.w, p.h)) : p.def;
        setup = normSetup(Object.assign({}, setup, { w: p.w, h: p.h, count })); newBoard();
      });
      quick.appendChild(b);
    });
    $("findOne").addEventListener("click", () => {
      if (!board || board.status !== "playing") return;
      const i = board.words.findIndex((w) => !w.found);
      if (i >= 0) foundWord(i, true);
    });
    $("findAllButOne").addEventListener("click", () => {
      if (!board || board.status !== "playing") return;
      const left = board.words.map((w, i) => (w.found ? -1 : i)).filter((i) => i >= 0);
      left.slice(0, -1).forEach((i) => foundWord(i, true));
    });
    $("overlap3").addEventListener("click", () => newBoard(null, 3));
    $("overlap4").addEventListener("click", () => newBoard(null, 4));
    $("codeGo").addEventListener("click", () => {
      const c = parseInt($("codeIn").value, 10);
      if (c >= 100000 && c <= 999999) newBoard(c);
    });
  }

  // ---------- Start ----------
  // The saved board for this setup if it still fits (and has the link's board code), else a new one
  if (!loadBoard(LINK_CODE, LINK_VERSION)) newBoard(LINK_CODE, null, LINK_VERSION);
})();
