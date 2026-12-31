export const notes={
 idea:'岛上的东西收起来都会变成一片叶子，放下又变回来。旧标志被点了一下，噗地收成一片叶子，左右摇着落下，插进地里；木招牌弹出来，底下长出一颗大头菜兔子，刚才那片叶子就是它的左耳。四个木头字依次跳上招牌，天蓝色的行李牌荡进来。停住以后一直有风，叶子耳朵和吊牌在晃，它隔几秒会高兴起来，招招手，头边冒出小花和音符。',
 research:'标题：在官方标题图上量过，歪歪扭扭的黄色粗衬线木字，笔画粗约为字高的 .21，左上亮、右下暗，每个字的高低和角度都不同；木牌像一间小房子，屋檐两边伸出，下面贴着字的轮廓放宽；斜挂的行李牌上半天蓝、下半奶油色，字是蓝的。东西收起来或放下之前是一片叶子，大头菜是岛上每周买卖的东西，反应动作会在头边冒出小图案。取舍：不用官方那片带圆孔的叶子、棕榈树、齿轮时钟和欢迎语，它们是原作的标志；也没有做成普通白兔加两片叶子，那样认不出来。',
 sources:['https://animalcrossing.nintendo.com/new-horizons/','https://nookipedia.com/wiki/Furniture','https://nookipedia.com/wiki/Item:Turnips_(New_Horizons)','https://nookipedia.com/wiki/Reaction']
}
export const overlap=.2
export const legibleAt=.62
export const rest=.76
export const fit=.92
const {sin,cos,PI,min,max,hypot,pow,floor}=Math,TAU=PI*2
const mix=(a,b,k)=>a+(b-a)*k,clamp=v=>max(0,min(1,v)),ramp=(t,a,b)=>clamp((t-a)/(b-a)),sm=(t,a,b)=>{const k=ramp(t,a,b);return k*k*(3-2*k)}
const spring=(x,d,f)=>x<=0?0:1-Math.exp(-d*x)*cos(f*x)
const lapse=(now,from,span)=>{const q=(now-from)/span;return q<0?0:q-floor(q)},stay=(q,a,b,x,y)=>sm(q,a,b)-sm(q,x,y)
const rnd=i=>{const v=sin(i*127.1+11.7)*43758.5453;return v-floor(v)}
// The leaf the old logo turned into, on its way down: root x, root y, direction. The shader computes the same.
const FALL=.105,DOWN=.24,falling=t=>{const f=ramp(t,FALL,DOWN),e=f*f*(3-2*f);return[mix(400,331,e)+120*sin(f*7.2)*(1-f),mix(470,612,pow(f,1.4)),mix(-1.57,-1.75,f)+.85*cos(f*7.2)*(1-f)]}
/*data*/
// S O R A cut by hand: outline and raised face, each around its own middle.
const LETTERS=[
 {x:129,y:622,
  d:'M17.3 -90C1.7 -93.3 -14.2 -92.8 -29.1 -87C-41.6 -82.2 -52.5 -73.5 -59 -61.7C-65.6 -50 -67.2 -35.6 -64.3 -22.6C-53 28.2 10 14.1 24 26.8C25.9 28.6 26.8 30.9 27.1 33.5C29 49.6 0 53.1 -10.8 49.2C-19.5 46.1 -20.9 39.6 -26.2 37C-30.9 38.7 -56.9 54.3 -60 57.6C-60 60.5 -58.3 62.4 -56.7 64.5C-48.1 76.2 -36.4 85 -22.7 89.5C8.8 99.8 52.7 86.5 65.9 54.3C70.2 43.6 70.2 32.1 67.5 21.1C55 -29.3 -11.6 -17.6 -21.6 -28.2C-23.1 -29.8 -23.4 -32.1 -23.5 -34.3C-23.8 -38.8 -22.2 -42.6 -18.6 -45.4C-15.1 -48.2 -10.4 -49.4 -6 -49.8C14.9 -51.9 22 -39.3 26.9 -40C27.4 -37 28.2 -27.7 30.6 -26.1C31.9 -25.2 33 -25.7 34.4 -25.8C39 -26.2 49.3 -29.7 54.3 -31.1C56.1 -31.6 59.4 -31.8 60.9 -33.2C61.7 -34 62.1 -34.7 62.3 -35.9C62.7 -38.7 56.4 -64.6 55.4 -69.5C54.3 -74.8 48.1 -108.7 45.7 -110.4C45.1 -110.8 44.4 -111 43.6 -111C40.6 -111.1 26.8 -106.6 23 -105.6C11.6 -102.4 16.6 -99.6 17.3 -90Z',
  f:'M21.8 -98.4C22.2 -95.2 23.9 -90.8 22.3 -87.7C21.3 -85.8 19.5 -84.9 17.4 -84.6C15.6 -84.3 3.4 -86.7 -0.6 -86.7C-25.2 -86.9 -50.9 -74.1 -58.1 -49.2C-60.8 -39.7 -60.8 -29.6 -57.9 -20.1C-44.3 26 22.5 4.5 31.7 28.4C41.3 53.5 -1.1 61.6 -16.9 52.6C-20.7 50.5 -23.8 47.3 -26.7 44C-31.3 45.3 -48.6 56.1 -52.8 59.4C-51.5 63.1 -48.7 65.9 -46 68.6C-35.5 79.4 -21.6 85.7 -6.6 87C32.9 90.7 76 61.8 60.8 18C45.4 -26.3 -21.3 -8.9 -28.2 -28.7C-29.2 -31.4 -29.3 -34.5 -29.1 -37.2C-27.4 -54.9 -3.8 -58.1 9.9 -54.2C16.4 -52.4 19.3 -49.8 24.8 -46.8C26.8 -45.7 29.4 -45.2 30.9 -43.5C33.6 -40.6 32.9 -35.5 34.7 -32.1C39.1 -32.4 52.9 -35.6 56 -38.3C55 -48.9 50 -68 47.6 -79.3C46.4 -85.4 44.5 -99.8 41.6 -104.3C37.4 -104.1 24.7 -101 21.8 -98.4Z'},
 {x:277.2,y:611,
  d:'M-3.8 -88.4C-48.8 -85.7 -76.4 -45.4 -78.4 -3.1C-80.6 44.5 -52.5 86.2 -2.3 88.4C6.3 88.8 14.8 87.2 23 84.5C57.6 73.3 76.9 37.7 78.4 2.9C80.6 -46 48.8 -91.5 -3.8 -88.4ZM-1.3 -47.9C22.4 -49.2 36.4 -29.3 37.9 -7.6C39.5 16 28.9 46.4 1.3 47.9C-22.4 49.2 -36.4 29.3 -37.9 7.6C-39.5 -16 -28.9 -46.4 -1.3 -47.9Z',
  f:'M-2.8 -82.9C-45.8 -80.7 -71 -42.1 -72.9 -2.1C-75 42.4 -48.1 81.4 -1.3 82.9C6.2 83.2 13.9 81.6 21.1 79.3C54 68.8 71.5 34.6 72.9 1.9C74.9 -43.1 45.5 -85.3 -2.8 -82.9ZM-2.3 -53.4C24.2 -55.1 41.4 -33.9 43.4 -9C45.4 17.7 33.3 51.4 2.3 53.4C-24.2 55.1 -41.4 33.9 -43.4 9C-45.4 -17.7 -33.3 -51.4 -2.3 -53.4Z'},
 {x:441.5,y:626,
  d:'M-63.1 -55.2L-54.7 64.8C-60.4 65.5 -75.1 65.3 -79.2 68.3C-79.9 71.7 -78.8 87 -76.1 88.9C-73.7 90.7 -59.7 88.8 -55.9 88.8C-36.4 88.7 -16.8 86.8 2.7 85.8C5 85.7 8.8 86.2 10.5 84.3C12.7 82 10.6 70.5 10.3 67C10 65.1 10.3 62.2 8.8 60.7C6.6 58.4 -10.2 60.9 -14.2 61.2L-17.1 17.5L-3.6 16.6L24 58.7C23.3 59.4 22.7 60.6 22.5 61.6C22.1 63.5 24.1 81.8 24.9 83C25.3 83.5 25.7 83.9 26.2 84.3C29 86 38.8 83.9 42.3 83.5C56.7 82 71.1 80.7 85.4 79C87.5 78.7 90.7 78.9 92.1 77.2C94.1 75 91.6 63.8 91.2 60.6C90.9 58.6 91 55.4 89.6 53.8C88.8 52.9 88 52.6 86.8 52.4C83.9 51.8 71.4 53.8 67.7 54.2L37.8 8.7C40.2 7 42.9 5.6 45.2 3.8C54.4 -3.3 59.5 -14.1 61 -25.4C62.7 -37.9 61 -51.2 54.8 -62.3C45.9 -78.4 29.7 -85.2 11.9 -86C4 -86.3 -4.2 -85.1 -12 -84.6C-22.8 -83.8 -33.5 -83.3 -44.3 -82.8C-49.8 -82.5 -85.7 -81.8 -87.7 -80.1C-90.3 -77.8 -88.1 -67.1 -87.7 -63.5C-87.5 -61.5 -87.7 -58.3 -86.4 -56.6C-85.6 -55.7 -84.9 -55.3 -83.8 -54.9C-80.8 -54 -67.4 -55.4 -63.1 -55.2ZM-20.1 -16.5L-22.4 -49C-7 -49.3 20.1 -57.4 21.5 -35.7C22.5 -19.7 9.2 -18.5 -3.1 -17.7C-8.8 -17.3 -14.5 -17.1 -20.1 -16.5Z',
  f:'M-82.9 -75C-83.3 -70.6 -82.7 -65.2 -81.3 -61C-75.5 -59.5 -62.8 -63.2 -58.8 -58.5C-56.2 -55.4 -56.1 -35.9 -55.7 -30.9C-53.7 -3.8 -51.8 23.2 -49.9 50.3C-49.6 54.5 -47.8 64 -50 67.5C-53.7 73.4 -67.6 69.6 -73.5 73.1C-73.5 76.6 -73.4 80.7 -71.8 83.8C-64.2 84.2 0 81 5.2 79.7C6.1 75.6 5.5 69.5 3.8 65.7C1 65.3 -1.8 65.7 -4.7 66C-7.7 66.2 -11.8 67.3 -14.8 66.6C-16.6 66.2 -17.9 65.4 -18.9 63.8C-20.9 60.7 -20.7 48.4 -21 44.2C-21.6 36.5 -22.6 28.6 -22.7 20.9C-22.7 18.1 -22.9 15.4 -20.6 13.4C-17.8 11 -3.6 10.2 -0.5 12.1C2.5 14 18.6 40.2 21.9 45.2C23.7 48 28.6 54 29.3 57.1C30 59.8 28.5 61.2 28.2 63.7C27.8 66.8 29.1 76.5 30.7 79C38.1 78.7 82.2 74.5 86.6 72.6C87.1 68.5 86.6 61.9 84.3 58.4C79.5 58.3 69 60.9 65.2 59.1C61.8 57.4 48.8 35.6 45.8 30.9C43.2 26.9 32.2 12.3 32.4 8.5C32.7 1.5 50.6 -0 55 -22.8C57.3 -34.4 56.2 -47.9 50.6 -58.4C42.5 -73.7 27.1 -80.2 10.4 -80.5C5.5 -80.6 0.6 -79.9 -4.2 -79.5C-13.3 -78.9 -22.4 -78.2 -31.5 -77.8C-40.5 -77.3 -77.1 -76.9 -82.9 -75ZM1 -56.1C13.4 -56.7 25 -52 26.8 -38.2C28.5 -25.3 22 -16 9.2 -13.2C4.7 -12.3 -0.1 -12.3 -4.8 -12C-9.5 -11.7 -14.7 -10.7 -19.4 -11.2C-21.7 -11.4 -23.4 -12 -24.8 -14C-26.5 -16.8 -27.9 -41.6 -27.9 -46.2C-27.9 -48.8 -27.8 -51.3 -25.7 -53C-22.7 -55.5 -3.8 -55.9 1 -56.1Z'},
 {x:644.4,y:613,
  d:'M-25.7 -63.8L-82.6 54C-101.4 51.7 -101.3 48 -103.5 64.7C-103.8 67.1 -105.4 73.5 -104.6 75.5C-104.2 76.7 -103.7 77.2 -102.7 77.8C-100.1 79.4 -84.5 80.4 -80.5 80.9C-73.4 81.8 -33.7 87.5 -30.1 87.1C-28.9 87 -28.1 86.9 -27.2 86.1C-24.9 84 -24.9 73.5 -24.6 70.2C-24.4 68.4 -23.7 65.7 -24.3 64C-25.8 59.6 -36 60 -41 59.1L-34.3 45.1L20.9 50.8L24.6 65.5C7.8 64.9 7 60.5 6 76.5C5.8 79.2 4.5 85.7 5.5 88C6.1 89.3 6.7 90 8 90.6C10.2 91.7 28.4 92.3 32.2 92.5C39.2 93 79.8 96.7 83.1 96C84.3 95.8 85.1 95.6 85.9 94.7C87.8 92.6 87.3 82.5 87.4 79.4C87.5 77.4 88.2 74 87.3 72.2C85.4 68.2 73.6 69.1 69.3 68.4C65.8 53.2 61.4 38 57.5 22.9C50.4 -4.2 43.3 -31.3 36.3 -58.4C35.3 -62.5 29.9 -85.8 28 -87.4C24.8 -90.1 -24.8 -89.6 -32.7 -89.8C-35.5 -89.9 -40.3 -91 -42.7 -89.1C-45.5 -86.9 -44.7 -74.8 -44.8 -71.1C-44.8 -69.5 -45.3 -67.3 -44.5 -65.9C-42.5 -62.5 -29.7 -63.8 -25.7 -63.8ZM1.1 -29.5L13.6 20.8L-21.1 17.2L1.1 -29.5Z',
  f:'M-38.6 -83.8C-39.4 -79.6 -39.9 -73.9 -38.7 -69.8C-33.5 -68.5 -22.8 -71.6 -20.5 -65.5C-19.9 -64.1 -20.2 -62.8 -20.5 -61.4C-21.3 -57.8 -26.3 -49.3 -28.1 -45.5C-34.8 -31.7 -41.5 -17.7 -48.3 -3.9C-52 3.7 -76.2 55.7 -78.9 57.9C-82.8 61.1 -91.2 58.3 -96 58.1C-98.4 61.8 -98.4 67.7 -98.8 72C-95 74.7 -86.8 74.5 -82.1 75.1C-73.4 76.2 -37.7 81.7 -31.9 80.7C-30.1 76.7 -30.1 71.4 -30.1 67C-37.2 63.1 -50.8 68.1 -44.7 53.9C-43.1 50.3 -40.1 41.7 -36.6 40.1C-33.6 38.7 -15.3 41.4 -10.8 41.9C-5.2 42.5 21.2 44.1 24.3 46.4C27.7 49 28.1 55.4 29.1 59.3C33.2 76.3 21.6 68.7 12.4 71C11.1 75.2 10.8 80.5 11.4 84.8C12.1 85.1 12.7 85.4 13.5 85.6C18.4 86.7 51 88.3 58.7 88.8C64.6 89.2 75.6 91.1 80.9 89.7C82.1 85.4 81.7 80.7 82 76.2C77.2 72.9 69.5 76.6 65.3 72C63 69.5 60.1 54.8 59 50.7C50.3 17.8 41.8 -15.2 33.2 -48.1C31.3 -55.6 26.7 -77.2 23.7 -82.7C20.1 -83.4 -32.9 -84.8 -36.4 -84.4C-37.2 -84.3 -37.8 -84.1 -38.6 -83.8ZM0.3 -34.9C2.7 -35.2 4.6 -33.7 5.9 -31.8C7.5 -29.4 7.8 -25.7 8.5 -22.9C10.2 -16.2 19 15.5 19 19.8C19 23 17.4 25.2 14.2 26C11.5 26.6 -20.7 23.3 -23 22.1C-24.9 21.2 -26.1 19.8 -26.4 17.7C-27 13.9 -22.5 6.7 -20.8 3.2C-17.7 -3.3 -7.3 -27.3 -4.3 -31.5C-3.6 -32.6 -3 -33.5 -1.8 -34.2C-1.2 -34.6 -0.5 -34.8 0.3 -34.9Z'},
]
// The board is what the letters leave when they melt together, under a small roof.
const BOARD='M38.7 501.5C47.1 503.4 73.2 500.3 78.3 502.3C79.6 502.8 80.4 503.3 81.1 504.5C82.6 507.1 82.5 513.3 80.8 515.6C77.6 520 55.1 527.8 43.9 557C33.6 583.7 37.2 616.2 56.6 638C58.8 640.5 65.4 645.2 65.9 648.3C66.9 655 45.3 657.8 43 676.7C40.7 694.6 61.8 714.7 75.2 724C107.9 746.7 157.1 744.4 189.3 721.6C194 718.3 198.7 714.4 202.6 710.3C204.9 707.8 207.4 702.6 211.1 702.3C214.3 702.1 217.8 706 220.3 707.6C225.5 711.1 231.2 714.3 237 716.7C254.1 724 273.5 726.2 291.8 723.3C305.1 721.3 318 716.7 329.4 709.6C331.4 708.3 333.7 706 336.4 706.7C336.8 706.8 337.2 707 337.6 707.2C341.6 710 340 734 343.5 740.1C350.4 741.6 382.9 738.5 392.2 738.1C423.9 736.8 455.9 736 487.5 733.2C503 731.8 518.4 729.8 533.9 728.2C541.1 727.5 552.6 727.5 559 724.8C559.5 722.1 560.3 719.1 563 718.1C565.3 717.3 591.3 721.3 595.7 721.8C633.3 726.5 671.2 729.1 708.9 731.7C717.8 732.3 744 735.2 751 734C754.1 728.8 758.2 670.9 757 663C752.1 659.6 742.9 662.7 739 658.6C736.4 656 735 646 734 642.2C731.3 631.7 718.8 587.3 718.1 580.3C717.5 573.2 720.2 520.1 720.8 508.9C720.9 506.2 720.3 501.8 722.4 499.7C726.5 495.6 755.9 500.7 763.3 497.3C764.2 494.4 764.2 489.8 762.8 487.1C761.1 484 736 462.6 731.4 458.5C726.4 454 708.1 435.8 703.3 434.4C699.2 433.2 685 434.4 680 434.5C661.1 435 642.1 435 623.2 435C598.5 435 573.7 435.3 549.1 436C527.4 436.6 505.6 436.2 483.9 436.7C447.6 437.7 411.2 437 374.9 438C361.9 438.3 348.9 437.9 336 438.3C285.4 439.6 234.8 438.7 184.2 440C161 440.6 137.8 440.3 114.6 441C109.4 441.1 99.8 439.9 95.2 441.2C90.8 442.4 57.5 472.6 51.4 477.9C48.4 480.4 38.2 487.9 36.9 490.8C35.6 493.8 37.1 498.9 38.7 501.5Z'
const PLANE='M58 489.1C65 494.8 87.2 483 92.5 502.3C94.5 509.2 94.2 518.5 88.9 523.9C86.5 526.4 83.1 527.8 80.3 529.7C68.3 538 58.8 549.2 53.9 563C46.9 582.9 48.3 607.3 60.8 624.8C64.7 630.2 69.9 634 74 639.1C75.5 641 76.7 643.3 77.2 645.7C82.5 670.4 37.8 661.9 61 694.2C68 704 77.1 712.2 87.6 718.3C115.9 734.6 157.7 730.6 183.8 711.4C187.5 708.7 191.3 705.5 194.4 702.2C198.8 697.5 202 692.1 208.7 691C211.7 690.4 214.7 690.8 217.4 692C220.9 693.5 223.8 696.2 226.8 698.2C240 707 255.9 712.4 271.7 713C288.8 713.6 306.4 710 321.2 701.2C324.2 699.4 327.1 696.9 330.5 695.8C333.8 694.7 337.3 694.7 340.6 695.9C354.9 701 349.4 716.9 353.2 727.9C358.9 729.9 395 726.4 403.8 726C418.7 725.4 433.5 724.7 448.3 724.4C473 724 508.3 719.4 533.7 716.7C537.7 716.3 544.3 716.5 548 715.2C553.8 713.1 553.8 707.2 563 706.5C569.8 706 589.2 709.4 597.1 710.5C614.7 712.7 731.2 723.7 741 721.8C743.4 716.8 746.5 678.3 744.9 672.8C739.4 670.7 734 670.8 729.9 665.8C725.2 660.1 716.2 619.1 713.6 609.1C711.4 600.4 707.5 590.3 706.7 581.4C706.1 575 708.7 510.2 709.6 502.3C709.9 499.9 710.3 497.7 711.4 495.5C718.7 480.9 738.3 490.8 742.2 484.7C740.5 481.4 702.3 446.9 699.3 446C695.5 444.8 689.8 445.7 685.9 445.8C662 446.2 638.1 446.1 614.3 446.7C594.2 447.3 574.1 446.7 554 447.3C487.2 449 420.3 447.9 353.5 449.7C340.4 450.1 327.3 449.7 314.1 450C261.9 451.4 209.6 450.5 157.4 452C149.4 452.2 102.7 451.7 99.2 452.7C94.8 454 71.8 475.4 66.5 480C63.7 482.4 58.7 485.2 58 489.1Z'
/*end*/
const TURNIP='M345 262C361 246 404 243 434 268C468 296 480 338 474 378C466 432 414 472 345 472C276 472 224 432 216 378C210 338 222 296 256 268C286 243 329 246 345 262Z'
// STUDIO, drawn with one round pen: glyph, distance from the first
const HAND=[['M14-13C8-20-10-19-10-9C-10 2 13-2 13 9C13 20-8 20-13 12',0],['M-14-16H14M0-16V17',33],['M-12-16V5C-12 21 12 21 12 5V-16',67],['M-12-16V17H-3C18 17 18-16-3-16Z',101],['M0-16V17',126],['M0-17C-22-17-22 18 0 18C22 18 22-17 0-17Z',155]]
const NOTE='M-9 13C-9 7 0 5 3 9V-15L17-19V-9L8-6.500V12C8 20-9 21-9 13Z',PETALS=[0,1,2,3,4].map(i=>[9.5*sin(i*TAU/5),-9.5*cos(i*TAU/5)])
export function paint({c},t,now=t){
 const u=c.canvas.width/800;c.setTransform(u,0,0,u,0,0)
 const made=new Map(),P=d=>{if(typeof d!=='string')return d;let p=made.get(d);if(!p)made.set(d,p=new Path2D(d));return p}
 const fill=(d,col)=>{c.fillStyle=col;c.fill(P(d))},line=(d,col,w)=>{c.strokeStyle=col;c.lineWidth=w;c.stroke(P(d))}
 const group=fn=>{c.save();fn();c.restore()},clip=(d,fn)=>group(()=>{c.clip(P(d));fn()}),alpha=(a,fn)=>{if(a>0)group(()=>{c.globalAlpha*=min(1,a);fn()})}
 const at=(x,y,a,fn,k=1,j=k)=>group(()=>{c.translate(x,y);if(a)c.rotate(a);if(k!==1||j!==1)c.scale(k,j);fn()})
 const dot=(x,y,r,q,col,a=0)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,max(0,r),max(0,q),a,0,TAU);c.fill()}
 const stops=(g,st)=>{st.forEach(([k,col])=>g.addColorStop(k,col));return g}
 const grad=(x,y,X,Y,...st)=>stops(c.createLinearGradient(x,y,X,Y),st),glow=(x,y,r,X,Y,R,...st)=>stops(c.createRadialGradient(x,y,r,X,Y,R),st)
 c.lineCap=c.lineJoin='round'
 function leaf({x,y,a,L,W,bend=0,flip=1,bite=0}){
  const N=28,S=[];let X=x,Y=y
  for(let i=0;i<=N;i++){const th=a+bend*pow(i/N,1.35);S.push([X,Y,cos(th),sin(th)]);X+=cos(th)*L/N;Y+=sin(th)*L/N}
  const wide=s=>s<.56?pow(sm(s,.03,.56),.72):pow(max(0,1-pow((s-.56)/.44,2.3)),.56)
  const pt=(s,v,px=0)=>{const f=clamp(s)*N,i=min(N-1,floor(f)),k=f-i,p=S[i],q=S[i+1],h=(v*W*wide(clamp(s))+px)*flip;return[mix(p[0],q[0],k)-mix(p[3],q[3],k)*h,mix(p[1],q[1],k)+mix(p[2],q[2],k)*h]}
  const notch=[.33,.54,.73,.88]
  const half=dir=>{
   const p=new Path2D();p.moveTo(...pt(0,0));for(let i=1;i<=10;i++)p.lineTo(...pt(i/10,0))
   let s=1
   for(let j=notch.length-1;j>=0;j--){const n=notch[j],g=s-n
    p.bezierCurveTo(...pt(s-g*.2,dir*1.07),...pt(n+g*.4,dir*1.07),...pt(n+.016,dir*.93));p.lineTo(...pt(n-.004,dir*1.03));s=n}
   p.bezierCurveTo(...pt(.24,dir*1.05),...pt(.14,dir),...pt(0,0,dir*7));p.closePath();return p
  }
  const tip=pt(1,0),A=half(-1),B=half(1)
  const all=new Path2D();all.addPath(A);all.addPath(B)
  fill(all,grad(x,y,tip[0],tip[1],[0,'#2f8f45'],[.5,'#48a848'],[1,'#74c24a']))
  fill(A,grad(x,y,tip[0],tip[1],[0,'#58b04a'],[.5,'#78c84c'],[1,'#a8dc5c']))
  const belly=(dir,col,al)=>{const p=new Path2D();p.moveTo(...pt(.16,dir*.4));for(let i=1;i<=9;i++)p.lineTo(...pt(.16+.74*i/9,dir*.34));for(let i=9;i>=0;i--)p.lineTo(...pt(.16+.74*i/9,dir*(.34+.42*sin(PI*i/9))));p.closePath();alpha(al,()=>fill(p,col))}
  belly(-1,'#c2ea70',.35);belly(1,'#7ccc52',.35)
  for(const dir of [-1,1])[.36,.56,.74,.88].forEach((n,j)=>{
   const s0=n-.2+.025*j,a0=pt(s0,0),e0=pt(n-.03,dir*.84),c0=pt(s0+.11,dir*.36),b0=pt(s0-.045,0),c1=pt(s0+.06,dir*.5),v=new Path2D()
   v.moveTo(...a0);v.quadraticCurveTo(...c0,...e0);v.quadraticCurveTo(...c1,...b0);v.closePath()
   alpha(.5,()=>fill(v,dir<0?'#4aa648':'#217a40'))
   const q=new Path2D(),w=3.1-.4*j;q.moveTo(...pt(s0-w/L,0));q.quadraticCurveTo(...c0,...e0);q.quadraticCurveTo(...c0,...pt(s0+w/L,0));q.closePath()
   fill(q,dir<0?'#dcf5a0':'#a6e070');line(q,dir<0?'#dcf5a0':'#a6e070',1.4)
  })
  const rib=new Path2D(),r=s=>8.5*pow(1-s,.7)+.7;rib.moveTo(...pt(0,0,-r(0)));for(let i=1;i<=12;i++)rib.lineTo(...pt(i/12*.95,0,-r(i/12)));for(let i=12;i>=0;i--)rib.lineTo(...pt(i/12*.95,0,r(i/12)));rib.closePath()
  fill(rib,'#e6f6b8')
  const lee=new Path2D();lee.moveTo(...pt(0,0,1));for(let i=1;i<=12;i++)lee.lineTo(...pt(i/12*.95,0,.1*r(i/12)));for(let i=12;i>=0;i--)lee.lineTo(...pt(i/12*.95,0,r(i/12)));lee.closePath();fill(lee,'#bfe287')
  if(bite){const was=c.globalCompositeOperation;c.globalCompositeOperation='destination-out';const [bx,by]=pt(.665,-1.06),[dx,dy]=pt(.735,-1.02);dot(bx,by,14,14,'#000000');dot(dx,dy,9,9,'#000000');c.globalCompositeOperation=was}
 }
 // a round of cream puffs that opens and dries up
 const puff=(x,y,R,k,seed,n=9,flat=1)=>{if(k<=0||k>=1)return
  const e=1-(1-k)**3,list=[];for(let i=0;i<=n;i++){const a=i*TAU/n+rnd(seed+i)*.5,r=i<n?R*(.3+.7*e):0;list.push([x+cos(a)*r,y+sin(a)*r*flat,R*(i<n?.36+.2*rnd(seed+i*3):.62*(1-e))*pow(1-k,.55)*min(1,k*7)])}
  for(const [X,Y,r] of list)dot(X+r*.06,Y+r*.09,r+2.5,r+2.5,'#d5b87f');for(const [X,Y,r] of list)dot(X,Y,r,r,'#fff3d3')}
 const breeze=sm(t,.60,.72),wind=(lag,k=1)=>breeze*k*(.62*sin(now*6.3-lag)+.38*sin(now*10.1-lag*1.4+1))
 // now and then it is simply happy; it also waves goodbye
 const q=lapse(now,.82,1.75),glad=stay(q,.03,.1,.40,.48),bye=stay(t,.79,.85,.93,.995),wave=max(glad,bye)
 // the turnip: pushed out of the ground behind the board
 const lift=x=>spring(x-.355,22,34),pop=lift(t),rush=t>.355?pop-lift(t-.016):0
 const hk=1.1*mix(.62,1,clamp(pop)),hy=289*(1-pop)-7*wave*Math.abs(sin(now*15))+1.6*wind(0),tilt=.016*wind(.4)+.045*wave*sin(now*15)
 const H=(x,y)=>[345+(cos(tilt)*x-sin(tilt)*y)*hk,440+hy+(sin(tilt)*x+cos(tilt)*y)*hk]
 if(t>.095&&t<=.355){ // the old logo is a leaf now; it plants itself, then something moves below
  const [x,y,a]=falling(t),born=spring(t-.095,60,70),tug=stay(t,.292,.305,.345,.355)*sin(t*210)*.13
  leaf({x,y,a:a+tug,L:225*born,W:55*born,bend:.2+.5*(1-ramp(t,FALL,DOWN))*sin(ramp(t,FALL,DOWN)*7.2+1),bite:1})
 }
 if(t>.355)group(()=>{
  c.beginPath();c.rect(-100,-100,1000,790);c.clip()
  const [lx,ly]=H(-21,-172),[rx,ry]=H(23,-172),grow=spring(t-.38,20,30)
  leaf({x:lx,y:ly,a:-1.75+tilt+.05*wind(.3),L:225,W:55,bend:.2+3*rush+.17*wind(1.2),bite:1})
  leaf({x:rx,y:ry,a:-1.2+tilt+.045*wind(.9),L:max(12,mix(40,240,grow)),W:max(6,mix(16,54,grow)),bend:mix(2.5,1.3,grow)+3.4*rush+.2*wind(2)})
  at(345,440+hy,tilt,()=>{
   c.translate(-345,-440)
   line(TURNIP,'#c49a5c',4);fill(TURNIP,glow(300,318,14,338,356,176,[0,'#fffef6'],[.5,'#fff6e0'],[.8,'#f7e4bd'],[1,'#dfbf88']))
   clip(TURNIP,()=>{
    fill('M200 236H490V350H200Z',grad(0,248,0,322,[0,'#b4d873ff'],[.5,'#cfe69a90'],[1,'#e8f2c000']))
    for(const [d,w] of [['M214 326Q226 316 243 312',3.2],['M212 344Q219 339 228 337',2.4],['M476 318Q466 309 452 304',3],['M474 414Q463 421 450 424',3],['M218 414Q230 424 244 428',2.6]])alpha(.75,()=>line(d,'#d3c08a',w))
   })
   for(const e of [-1,1]){dot(345+e*112,402,19,11.5,'#f4a48c90');at(345+e*61,366,0,()=>{
    dot(0,3,33,33,'#c9a878');dot(0,0,32,32,'#4a3121')
    c.strokeStyle='#7a5438';c.lineWidth=3.4;c.beginPath();c.arc(0,0,25.5,0,TAU);c.stroke()
    c.rotate(PI/2*(sm(q,.05,.16)+sm(q,.33,.45)));line('M-11.5-11.5L11.5 11.5M11.5-11.5L-11.5 11.5','#fff1cc',8.6)})}
   if(wave>.02)fill(`M${345-13*wave} 402Q345 ${402-3*wave} ${345+13*wave} 402Q${345+11*wave} ${402+22*wave} 345 ${402+22*wave}Q${345-11*wave} ${402+22*wave} ${345-13*wave} 402Z`,'#b8463e')
   line('M345 396V402Q337 410 329 404M345 402Q353 410 361 404','#8a5a3a',4);fill('M335 388Q345 383 355 388Q353 397 345 399Q337 397 335 388Z','#ea8d7c')
  },hk)
  arm(true)
 })
 // one paw over the edge, or up in the air behind the board
 function arm(back){const w=wave,on=spring(t-.43,36,44);if(on<=0||back!==(w>.22))return
  const a=-1.95+.30*w*sin(now*26),X=206+cos(a)*132*w,Y=448+hy*.4+sin(a)*132*w
  if(w>.02){const d=`M206 470L${X} ${Y}`;line(d,'#c49a5c',46*min(1,.8+w));line(d,'#fff3d8',39*min(1,.8+w))}
  at(X,Y,a*.4*w,()=>{dot(3,4,29,24,'#5a3216'+(back?'00':'55'));dot(0,0,29,24,'#c49a5c');dot(0,-.5,26,21.5,'#fff6e0');line('M-8 7V15M7 7V15','#c9a36a',3)},on)}
 // the board springs up, and gives a little under every letter
 const land=[0,1,2,3].map(i=>.405+.036*i),HOP=.085,give=land.reduce((s,b)=>{const x=t-b-HOP;return s+(x>0?Math.exp(-x*42)*sin(x*85):0)},0)
 const rise=spring(t-.262,26,38)
 if(t>.262)at(400,742,.004*give,()=>{
  c.translate(-400,-742+2.6*give)
  at(0,9,0,()=>{fill(BOARD,'#4f2c15');line(BOARD,'#4f2c15',2)})
  fill(BOARD,'#ecc48c')
  clip(BOARD,()=>{at(3.5,4,0,()=>fill(BOARD,'#d3a064'));at(8,9,0,()=>fill(BOARD,'#a56f3c'));at(12.500,14,0,()=>fill(BOARD,'#74441f'))})
  fill(PLANE,'#a26c3a')
 },1+.12*(1-rise),max(.001,rise))
 LETTERS.forEach((l,i)=>{const s=land[i],k=ramp(t,s,s+HOP);if(k<=0)return
  const x=t-s-HOP,squash=x>0?Math.exp(-x*38)*sin(x*80)*.24:0,high=130*sin(PI*k)*(1-.25*k),size=min(1,.3+k*1.5)
  const nod=glad*4*max(0,sin(now*15-i*.9))
  const place=(dx,dy,fn)=>at(l.x+dx,l.y+96+dy,(1-k)*(i%2?.6:-.6),()=>{c.translate(0,-96);fn()},size*(1+squash),size*(1-squash))
  if(k>.55){alpha(.32,()=>place(9+high*.1,12+high*.16,()=>{fill(l.d,'#3c1f0c');line(l.d,'#3c1f0c',4)}));alpha(.5,()=>place(5,7,()=>fill(l.d,'#4a280f')))}
  place(0,-high-nod,()=>{fill(l.d,'#ffeb9c');clip(l.d,()=>{at(4,4.5,0,()=>fill(l.d,'#f3b32a'));at(8,9,0,()=>fill(l.d,'#d98d14'))});fill(l.f,'#ffcc39')})
 })
 arm(false)
 const paw=spring(t-.44,36,44);if(paw>0)at(478,444+hy*.4,0,()=>{dot(3,4,29,24,'#5a321655');dot(0,0,29,24,'#c49a5c');dot(0,-.5,26,21.5,'#fff6e0');line('M-8 7V15M7 7V15','#c9a36a',3)},paw)
 // bow, string and luggage tag
 const tie=spring(t-.425,34,46),swing=spring(t-.50,15,29),size=spring(t-.50,40,44),hole=[528,400],ang=mix(-2.1,-.14,swing)+.05*wind(1.6)+.05*glad*sin(now*15+1)
 if(tie>0){
  if(size>0){const sag=26+5*wind(.6);line(`M360 457Q${(360+hole[0])/2} ${440+sag} ${hole[0]} ${hole[1]}`,'#5a321680',6);line(`M360 454Q${(360+hole[0])/2} ${436+sag} ${hole[0]} ${hole[1]}`,'#fbeecb',4)}
  at(345,456,.05*wind(.8),()=>{
   const bow='M-6-6C-22-30-58-34-62-18C-65-6-65 8-62 20C-58 36-22 30-6 8ZM6-6C22-30 58-34 62-18C65-6 65 8 62 20C58 36 22 30 6 8Z',knot='M-13-15Q0-20 13-15Q17 2 13 18Q0 23-13 18Q-17 2-13-15Z'
   at(4,7,0,()=>fill(bow,'#4a280f70'));fill(bow,'#4fafd8');clip(bow,()=>{fill('M-70 4Q-30 10-6 2L6 2Q30 10 70 4V40H-70Z','#3993c0');line('M-12-4Q-30-10-46-9M12-4Q30-10 46-9','#a6dcf0',4)});fill(knot,'#8fd6ec');line('M-6-9Q0-12 6-9','#d8f3fb',3.500)
  },.95*tie)
 }
 if(size>0)at(hole[0],hole[1],ang,()=>{
  const card='M9-60H217Q225-60 225-52V52Q225 60 217 60H9L-27 28V-28Z'
  at(6,10,0,()=>fill(card,'#2a160a66'));fill(card,'#3f8fae');at(0,-3,0,()=>fill(card,'#7cc7e0'))
  clip(card,()=>at(0,-3,0,()=>{
   fill('M60-14C70-44 100-46 112-26C124-54 176-54 190-14Z','#3fa66a');fill('M60-14C70-44 100-46 112-26C106-22 102-18 100-14Z','#5cc07c');dot(34,-36,11,11,'#fff2c0')
   let d='M-40-8';for(let i=0;i<14;i++)d+=`q10 ${i%2?-7:7} 20 0`;fill(d+'V80H-40Z','#fff6dd')
   line(card,'#a9e0f0',5)
  }))
  dot(0,0,10,10,'#3f8fae');dot(0,0,7,7,'#1b2430')
  HAND.forEach(([d,x],i)=>{const k=spring(t-.545-.012*i,48,60);if(k>0)at(25+x*1.06,22,0,()=>line(d,'#2477c2',8.6),1.04*k)})
 },size)
 // --- puffs: logo to leaf, leaf into the ground, board out of the ground
 puff(400,410,200,ramp(t,.05,.15),1,11);puff(331,618,64,ramp(t,.236,.30),20,7,.5)
 puff(70,738,60,ramp(t,.268,.36),40,7,.6);puff(735,738,60,ramp(t,.272,.364),50,7,.6);puff(400,744,70,ramp(t,.262,.345),60,8,.5)
 // --- what happiness looks like on this island
 if(glad>0)[[150,262,-.3,0],[108,338,.15,1],[196,196,.25,2]].forEach(([x,y,a,i])=>{
  const k=q-.07-.045*i,s=spring(k*1.75,16,26)*(1-sm(q,.38,.45));if(s<=0)return
  at(x+7*sin(q*30+i),y-60*k,a+.2*sin(q*34+i*2),()=>{if(i===1){line(NOTE,'#0b6f80',5);fill(NOTE,'#22c4d8')}else{const col=i?'#ff9a2e':'#ff6fa3',edge=i?'#b45a10':'#b83a68';for(const [X,Y] of PETALS)dot(X,Y,11.5,11.5,edge);for(const [X,Y] of PETALS)dot(X,Y,9.5,9.5,col);dot(0,0,6.5,6.5,'#fff1a8')}},1.35*s)
 })
}
export const shader=`
vec3 forestLeaf(float t){
 float f=sat((t-.105)/.135),e=f*f*(3.-2.*f);
 return vec3(mix(400.,331.,e)+120.*sin(f*7.2)*(1.-f),mix(470.,612.,pow(f,1.4)),mix(-1.57,-1.75,f)+.85*cos(f*7.2)*(1.-f));
}
vec4 forestLayer(sampler2D tex,vec2 uv,float t){
 vec2 q=uv*800.;
 vec4 a=textureLod(tex,uv,0.);
 vec3 c=a.rgb/max(a.a,.001);
 float d=c.r-c.b,wood=smoothstep(.27,.33,d)*(1.-smoothstep(.5,.6,d))*smoothstep(.5,.58,c.g/max(c.r,.01))*(1.-smoothstep(.8,.84,c.g/max(c.r,.01)))*smoothstep(430.,436.,q.y);
 // a sawn plank: long drifting grain, one knot, a few cracks
 vec2 e=(q-vec2(612.,492.))/vec2(30.,11.);float knot=exp(-dot(e,e));
 float flow=q.y+11.*noise(vec2(q.x*.0052,q.y*.013+4.))+2.*noise(vec2(q.x*.021,q.y*.07))+15.*knot*sign(e.y+.05)*min(1.,abs(e.y)*1.4);
 float band=noise(vec2(q.x*.0032,flow*.105)),fine=noise(vec2(q.x*.010+7.,flow*.40));
 float crack=smoothstep(.030,.004,abs(noise(vec2(q.x*.0045+2.,flow*.05))-.5))*smoothstep(.52,.68,noise(vec2(q.x*.011+20.,q.y*.028)));
 c*=mix(1.,.88+.17*band+.10*fine-.30*crack-.22*knot,wood);
 // cards of the island are pressed paper, leaves have soft cells between their veins
 float tag=smoothstep(.02,.08,c.b-c.r)*smoothstep(.5,.6,c.g)*step(q.y,470.);
 c*=1.+tag*.05*(noise(q*vec2(.16,.13))-.5);
 if(light){ // a cream vegetable on a light page needs its edge
  float in1=textureLod(tex,uv,3.).a;
  c*=mix(vec3(.80,.72,.62),vec3(1.),smoothstep(.50,.92,in1));
 }
 return vec4(c*a.a,a.a);
}
vec4 forestPast(vec2 v,float lod){vec2 u=v/800.+.5;vec2 e=smoothstep(vec2(0.),vec2(.01),u)*smoothstep(vec2(1.),vec2(.99),u);return textureLod(prevMap,u,lod)*e.x*e.y;}
vec4 forestCut(vec2 uv,float t,vec2 p,float k){
 vec2 q=uv*800.;vec4 live=forestLayer(liveMap,uv,t);
 if(t>.215)return live;
 // tapped once, then it is drawn into the leaf and stays on it as a pale print
 float press=smoothstep(.002,.022,t)-smoothstep(.022,.05,t),go=smoothstep(.038,.112,t);
 vec3 leaf=forestLeaf(t);
 vec2 mid=mix(vec2(400.),leaf.xy+vec2(cos(leaf.z),sin(leaf.z))*112.,go);
 float turn=(leaf.z+1.5708)*go+2.4*go*(1.-go),size=mix(1.,.27,go);
 vec2 v=q-mid-vec2(0.,26.*press);v=vec2(cos(turn)*v.x+sin(turn)*v.y,cos(turn)*v.y-sin(turn)*v.x)/(size*vec2(1.+.06*press,1.-.10*press));
 vec4 old=forestPast(v,max(0.,-log2(size)-.3));
 float on=smoothstep(.088,.108,t),lum=dot(old.rgb,vec3(.3,.59,.11));
 live.rgb=mix(live.rgb,vec3(.90,.97,.66)*live.a,sat(old.a*.35+lum*.65)*on*(1.-smoothstep(.150,.212,t))*.75);
 old.rgb=mix(old.rgb,vec3(.42,.72,.28)*old.a,go*.85);
 old*=1.-on;
 return live+old*(1.-live.a);
}
`
// The same without WebGL: tapped, drawn in, printed on the leaf.
export function enter2d(c,from,to,k){
 const w=c.canvas.width,t=k*overlap,press=sm(t,.002,.022)-sm(t,.022,.05),go=sm(t,.038,.112),[x,y,a]=falling(t),on=sm(t,.088,.108),size=mix(1,.27,go)
 const old=(al,op)=>{if(al<=0)return;c.save();c.globalCompositeOperation=op;c.globalAlpha=al;c.scale(w/800,w/800);c.translate(mix(400,x+cos(a)*112,go),mix(400,y+sin(a)*112,go)+26*press);c.rotate((a+PI/2)*go+2.4*go*(1-go));c.scale(size*(1+.06*press),size*(1-.1*press));c.drawImage(from,-400,-400,800,800);c.restore()}
 c.drawImage(to,0,0,w,w);old(.6*on*(1-sm(t,.150,.212)),'source-atop');old(1-on,'destination-over')
}
