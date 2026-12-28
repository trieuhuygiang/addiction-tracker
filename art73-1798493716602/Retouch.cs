using System;
using System.IO;
using System.Drawing;
using System.Drawing.Imaging;
using System.Drawing.Drawing2D;
using System.Runtime.InteropServices;
public class Retouch {
 static string dir;
 static int w,h;
 static byte[] O,G,F;
 static double clip(double a) => Math.Max(0, Math.Min(1,a));
 static double smooth(double a){a=clip(a);return a*a*(3-2*a);}
 static byte val(double a) => (byte)Math.Min(255,Math.Max(0,(int)(a+.5)));
 static byte[] read(Bitmap b){
 var data=b.LockBits(new Rectangle(0,0,b.Width,b.Height),ImageLockMode.ReadOnly,PixelFormat.Format32bppArgb);
 var bytes=new byte[b.Width*b.Height*4]; Marshal.Copy(data.Scan0,bytes,0,bytes.Length); b.UnlockBits(data);return bytes;
 }
 static Bitmap resize(Bitmap a,int width,int height){
 Bitmap b=new Bitmap(width,height,PixelFormat.Format32bppArgb);
 using(Graphics g=Graphics.FromImage(b))using(ImageAttributes ia=new ImageAttributes()){
 ia.SetWrapMode(WrapMode.TileFlipXY);
 g.CompositingMode=CompositingMode.SourceCopy;
 g.InterpolationMode=InterpolationMode.HighQualityBicubic;g.PixelOffsetMode=PixelOffsetMode.HighQuality;
 g.DrawImage(a,new Rectangle(0,0,width,height),0,0,a.Width,a.Height,GraphicsUnit.Pixel,ia);}
 return b;}
 static void save(string path,bool png) {
 using(var b=new Bitmap(w,h,PixelFormat.Format32bppArgb)){
 var data=b.LockBits(new Rectangle(0,0,w,h),ImageLockMode.WriteOnly,PixelFormat.Format32bppArgb);
 Marshal.Copy(F,0,data.Scan0,F.Length); b.UnlockBits(data);
 if(png)b.Save(path,ImageFormat.Png);
 else {var enc=Array.Find(ImageCodecInfo.GetImageEncoders(),v=>v.MimeType=="image/jpeg");using(var par=new EncoderParameters(1)){par.Param[0]=new EncoderParameter(Encoder.Quality,98L);b.Save(path,enc,par);}}
 }}
 static double rect(double x,double y,double l,double t,double r,double b,double feather){
 return smooth(.5+Math.Min(Math.Min(x-l,r-x),Math.Min(y-t,b-y))/feather);}
 static double range(double x,double a,double b,double f){return smooth(.5+Math.Min(x-a,b-x)/f);}
 static double disc(double x,double y,double cx,double cy,double r,double f){x-=cx;y-=cy;return smooth(.5+(r-Math.Sqrt(x*x+y*y))/f);}
 static void mix(int k,double m, int v){
 if(m<=0)return;
 if(m>=1){F[k]=G[v]; F[k+1]=G[v+1];F[k+2]=G[v+2];F[k+3]=G[v+3];return;}
 double a=O[k+3]*(1-m),b=G[v+3]*m;
 if(a+b>0)for(int j=0;j<3;j++)F[k+j]=val((O[k+j]*a+G[v+j]*b)/(a+b));
 F[k+3]=val(a+b);}
 static void objects(int i){
 int face=0;
 for(int y=0,k=0;y<h;y++)for(int x=0;x<w;x++,k+=4){
 double X=x*240.0/w,Y=y*240.0/w,u=Math.Min(X,240-X),m=1;
 if(i==9) m=1-Math.Max(rect(X,Y,79,-8,161,200,6),Math.Max(range(Y,161,260,7),range(Y,-10,38,5)));
 if(i==10){
 m=rect(u,Y,-10,29,67,151,11)*(1-disc(x,y,640,711,327,12));}
 if(i==11){
 m=rect(u,Y,-10,62,55,157,7)*(1-disc(x,y,643,677,357,8));
 }
 if(i==19) m=rect(X,Y,201,68,246,99,4);
 if(i==20)m=range(Y,-8,162,6);
 if(i==21)m=range(Y,-8,171,7);
 if(i==22)m=range(Y,-8,168,6);
 if(i==23)m= Math.Max(rect(u,Y,-10,47,52,96,7),rect(X,Y,29,85,211,152,9));
 if(i==24)m=rect(u,Y,-10,34,66,143,7)*(1-disc(X,Y,120,130,76,10));
 if(i==25)m=rect(X,Y,76,87,163,181,4);
 if(i==26)m=Math.Max(rect(X,Y,28,23,210,61,6),rect(X,Y,77,62,163,151,5));
 if(i==27)m=rect(X,Y,45,181,196,226,5);
 if(i==28)m=rect(u,Y,17,58,63,113,5);
 mix(k,m,k);
 if((i==10||i==11)&&disc(x,y,i==10?640:643,i==10?711:677,i==10?320:350,1)>0) for(int c=0;c<4;c++)if(F[k+c]!=O[k+c])face++;
 }
 if(i==10||i==11)Console.WriteLine("Clock "+i+" changed channels "+face);
 }
 static int id(int i){if(i==42||i==47)return 31;if(i==43||i==58)return 33;if(i==44||i==59)return 35;return i>=45&&i<=57?i-16:i;}
 static void scenes(int i){
 double[] areas;
 switch(id(i)){
 case 1:areas=new double[]{50,-20,275,63,16};break;
 case 2:areas=new double[]{32,18,82,122,7,337,1,380,139,6};break;
 case 3:areas=new double[]{-20,31,91,76,11,103,16,254,90,7,275,35,380,77,8,149,102,207,130,4,41,159,322,219,16};break;
 case 4:areas=new double[]{164,-15,390,85,16};break;
 case 5:areas=new double[]{27,79,146,173,9};break;
 case 6:areas=new double[]{-20,-20,325,79,12,-20,61,119,117,13,82,45,215,91,13};break;
 case 7:areas=new double[]{-20,-20,390,100,18};break;
 case 8:areas=new double[]{27,13,102,154,8,290,72,355,157,6,239,2,313,101,6};break;
 case 29:areas=new double[]{-15,0,74,178,7,64,21,123,117,6,288,-10,380,183,7};break;
 case 30:areas=new double[]{-2,28,57,80,5,62,-8,300,80,5,304,28,363,74,5};break;
 case 31:areas=new double[]{75,2,122,86,7,137,4,160,125,4,181,0,204,129,5,57,83,144,163,5};break;
 case 32:areas=new double[]{-9,9,83,64,5,122,14,154,92,6,168,-10,210,104,7,49,91,119,168,5,114,109,279,179,5};break;
 case 33:areas=new double[]{30,78,145,177,6,271,130,335,154,5,251,158,378,211,5};break;
 case 34:areas=new double[]{120,24,192,46,3};break;
 case 35:areas=new double[]{-9,0,14,133,4,30,59,57,124,4,64,65,107,119,3,110,14,132,134,4,124,18,174,61,6,260,62,299,99,4};break;
 case 36:areas=new double[]{119,23,164,72,4,221,19,267,73,4,183,77,205,101,3};break;
 case 37:areas=new double[]{13,0,63,90,6,106,24,131,82,4,258,25,284,82,4,301,-8,349,92,6};break;
 case 38:areas=new double[]{43,49,135,137,6,115,12,248,78,5,230,49,315,136,6,135,64,153,139,4,207,66,227,139,4};break;
 case 39:areas=new double[]{-12,-10,45,161,5,57,9,81,110,5,86,21,126,91,5,141,35,225,90,5,231,24,277,94,6,278,4,302,115,5,314,-7,374,174,6,68,145,291,180,6};break;
 case 40:areas=new double[]{54,4,309,57,7,69,76,311,118,5,66,106,114,142,4,259,108,314,139,4};break;
 case 41:areas=new double[]{-13,-10,68,121,6,80,0,146,110,6,162,0,275,74,5,257,0,322,113,6,314,-5,379,126,6,78,136,339,191,8};break;
 default:throw new Exception();
 }
 for(int y=0,k=0;y<h;y++)for(int x=0;x<w;x++,k+=4){
 double X=x*360.0/w,Y=y*360.0/w,m=0;
 for(int j=0;j<areas.Length;j+=5) m=Math.Max(m,rect(X,Y,areas[j],areas[j+1],areas[j+2],areas[j+3],areas[j+4]));
 mix(k,m,k);}
 }
 public static void Run(string d,int i){
 dir=d+"/";bool png=i>=9&&i<=28;string ext=png?".png":".jpg";
 using(var a=new Bitmap(dir+i+"o"+ext))using(var b=new Bitmap(dir+i+"g.png")){
 w=a.Width;h=a.Height;O=read(a);using(var z=resize(b,w,h))G=read(z);
 F=(byte[])O.Clone();if(png)objects(i);else if(i<60)scenes(i);else panels(i);
 save(dir+i+"f"+ext,png);
 }}
 static void panels(int i){
 bool p=i>=67;
 for(int y=0,k=0;y<h;y++)for(int x=0;x<w;x++,k+=4){
 double X=x*768.0/w,Y=y*512.0/h,m=0;
 if(Y<256&&X<384){
 double l=p?Math.Max(55,55+(Y-100)*.46):Math.Max(88,88+(Y-101)*.46);
 double r=p?Math.Min(370,370-(Y-81)*.64):Math.Min(338,338-(Y-80)*.66);
 m=rect(X,Y,l,8,r,p?224:182,8);
 }else if(Y<256){
 m=Math.Max(rect(X,Y,417,p?86:80,458,p?196:182,8),rect(X,Y,457,p?62:60,506,p?197:184,7));
 m=Math.Max(m,Math.Max(rect(X,Y,631,56,683,p?193:178,7),rect(X,Y,687,74,734,p?192:180,8)));
 }else if(X<384){
 double shift=(Y-300)*.145;
 m=rect(X,Y,(p?119:121)-shift,p?294:310,(p?262:247)+shift,p?486:454,7);
 }else{
 m=Math.Max(rect(X,Y,414,337,464,p?446:433,6),rect(X,Y,484,316,533,p?448:436,6));
 m=Math.Max(m,Math.Max(rect(X,Y,618,316,670,p?448:436,6),rect(X,Y,689,337,743,p?446:433,6)));
 }
 if(m>0&&X>5&&X<763&&Y>5&&Y<507&&Math.Abs(X-384)>6&&Math.Abs(Y-256)>6)mix(k,m,k);
 }
 }
}
