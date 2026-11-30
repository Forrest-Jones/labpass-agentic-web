// LabPass catalog: skills, tracks and labs. Shared by the page (app.js) and the
// action bridge, which has no page. Lab rows are [id, title, subtitle, xp, skillPoints].
export const SKILLS=[
  {id:"linux",name:"Linux",color:"#39ff88"},
  {id:"net",name:"Networking",color:"#2fd3ff"},
  {id:"web",name:"Web",color:"#a78bfa"},
  {id:"crypto",name:"Crypto",color:"#ffb547"},
  {id:"forensics",name:"Forensics",color:"#ff5c8a"},
  {id:"recon",name:"Recon",color:"#7dd3fc"}
];
export const TRACKS_RAW=[
  {id:"linux",name:"Linux Basics",icon:"🐧",color:"#39ff88",where:"OverTheWire: Bandit",labs:[
    ["l1","Navigate the filesystem","ls, cd, find, file",40,{linux:3}],
    ["l2","Permissions & users","chmod, chown, sudo",50,{linux:3}],
    ["l3","Pipes, grep & regex","text-fu for logs",50,{linux:2,forensics:1}],
    ["l4","Processes & services","ps, systemctl, cron",60,{linux:3}],
    ["l5","Bash scripting 101","loops, args, automation",70,{linux:3,recon:1}],
    ["l6","SSH & keys","secure remote access",60,{linux:2,net:1}]]},
  {id:"net",name:"Networking",icon:"🌐",color:"#2fd3ff",where:"TryHackMe: Pre-Security",labs:[
    ["n1","OSI & TCP/IP models","how packets travel",40,{net:3}],
    ["n2","Subnets & CIDR","addressing math",50,{net:3}],
    ["n3","Wireshark capture","read real traffic",70,{net:2,forensics:2}],
    ["n4","Nmap in your home lab","scan only what you own",70,{net:2,recon:3}],
    ["n5","DNS deep dive","records, lookups, zones",60,{net:2,recon:2}],
    ["n6","Firewalls & ports","ufw, iptables basics",60,{net:3,linux:1}]]},
  {id:"web",name:"Web Security",icon:"🕸️",color:"#a78bfa",where:"PortSwigger Web Security Academy",labs:[
    ["w1","HTTP & Burp setup","requests, proxies",50,{web:3,net:1}],
    ["w2","SQL injection lab","intentionally vulnerable app",90,{web:4}],
    ["w3","Cross-site scripting","reflected & stored",80,{web:4}],
    ["w4","Auth & sessions","cookies, JWT pitfalls",80,{web:3,crypto:1}],
    ["w5","Access control (IDOR)","broken authorization",80,{web:3,recon:1}],
    ["w6","Write a fix report","responsible disclosure",60,{web:2,recon:1}]]},
  {id:"ctf",name:"CTF Arena",icon:"🚩",color:"#ffb547",where:"picoCTF practice",labs:[
    ["c1","First flag: General Skills","warm-up challenges",50,{linux:1,recon:1}],
    ["c2","Crypto: ciphers & encodings","base64, XOR, Caesar",80,{crypto:4}],
    ["c3","Forensics: files & stego","metadata, hex, binwalk",80,{forensics:4}],
    ["c4","Web exploitation set","cookies, robots, source",90,{web:3,recon:1}],
    ["c5","Write-up & reflect","teach what you learned",70,{recon:2,forensics:1}]]}
];
