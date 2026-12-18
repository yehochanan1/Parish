from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics as fm
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.utils import simpleSplit
from reportlab.lib.colors import HexColor as C
import math,fitz
for n,path in [('R','lato/Lato_400Regular'),('B','lato/Lato_700Bold'),('T','playfair-display/PlayfairDisplay_400Regular')]:
 fm.registerFont(TTFont(n,'/usr/share/fonts/truetype/artifacts/'+path+'.ttf'))
F='Parishes-Rulebook-Map.pdf'
c=canvas.Canvas(F,pagesize=(660,940)); c.setTitle('Parishes | Households, treasuries and open decisions')
ink='#163F33'; rust='#9A3824'; gold='#98601E'; paper='#FFFBF2'; pale='#E7EFE6'; warm='#F9E8DB'; muted='#41534A'
def txt(x,y,t,s=13,f='R',col=ink,mid=False):
 c.setFillColor(C(col));c.setFont(f,s);(c.drawCentredString if mid else c.drawString)(x,940-y,t)
def rect(x,y,w,h,col):
 c.setFillColor(C(col));c.roundRect(x,940-y-h,w,h,8,stroke=0,fill=1)
def lines(x,y,w,t,s=13,col=muted,mid=False):
 for i,l in enumerate(simpleSplit(t,'R',s,w)):txt(x,y+i*(s+3),l,s,'R',col,mid)
 return y+i*(s+3)
def link(*pts,col=gold):
 c.setStrokeColor(C(col));c.setLineWidth(1.4)
 for (x,y),(u,v) in zip(pts,pts[1:]): c.line(x,940-y,u,940-v)
 d=math.atan2(v-y,u-x)
 for a in [d+.5,d-.5]:c.line(u,940-v,u-6*math.cos(a),940-v+6*math.sin(a))
def box(x,y,w,h,title,body,mode=0):
 bg,fg,fg2=[(pale,ink,muted),(ink,paper,paper),(warm,rust,muted)][mode]
 rect(x,y,w,h,bg);txt(x+w/2,y+24,title,15,'B',fg,True)
 end=lines(x+w/2,y+45,w-25,body,12.7,fg2,True)
 if end>y+h-7:print('box',title,end-y,h)
def page(n,title,sub):
 c.setFillColor(C(paper));c.rect(0,0,660,940,fill=1,stroke=0)
 txt(36,38,'PARISHES     /     CONSTITUTIONAL DESIGN',11,'B',gold);txt(570,38,'0%d   /   03'%n,11,'B',gold)
 txt(36,87,title,33,'T');lines(36,114,585,sub,14)
 c.setStrokeColor(C('#C9B18B'));c.line(36,47,624,47)
 txt(36,914,'18 DEC 2026     /     DRAFT FOR DISCUSSION',10,'B',gold);txt(438,914,'No contract changes or audit',11,'B',muted)
def split(top,bottom,centres=[179,481],middle=330):
 m=(top+bottom)/2
 for x in centres:link((middle,top),(middle,m),(x,m),(x,bottom))
def join(top,bottom):
 for x in (179,481):link((x,top),(x,(top+bottom)/2),(330,(top+bottom)/2),(330,bottom))
page(1,'One parish, many families','Two routes into the community lead to the same titles. Marriage adds a House, a shared treasury and a seat for an eligible King on the main council.')
box(36,155,286,85,'Invitation','A Prince may invite a Prince. A Princess may invite a Princess. Cross-invitations are excluded.')
box(338,155,286,85,'Birth into a House','A King and Queen register their child as a dependent Prince or Princess. The title lasts until marriage.')
join(240,270)
box(92,270,476,83,'Marriage initiation','The groom (Prince or King) and bride (Princess or widowed Queen) both consent. One additional witness must also sign.')
link((330,353),(330,378))
box(92,378,476,71,'One additional witness','Another King, another Queen or the developer wallet. The groom cannot witness his own marriage.')
link((330,449),(330,475))
box(36,475,588,87,'The House   /   King and Queen','A locked marriage NFT records the covenant. The couple controls the treasury together. A King may marry more than one Queen, though this is discouraged.',1)
split(562,594)
box(36,594,286,103,'Family life','Each child may later form a House or succeed to the parents’ treasury. Whether marriage changes inheritance rights remains open.')
box(338,594,286,103,'Main council','Kings vote on the common treasury. A widowed King keeps his vote. A divorced King loses it. No House may create a separate parish.')
split(697,728,[179,481],481)
box(36,728,286,92,'Council discipline','A high threshold is required to blacklist an individual or House for hostility to the parish or knowingly living an evil life.',2)
box(338,728,286,92,'Shared projects','Kings can start a treasury for a common purpose. Its members, funding rules and payout threshold still need definition.')
lines(36,850,588,'Open question   •   Can a dependent invite others or initiate marriage? Keep dependent status distinct from the authority to act, even when the title is the same.',13,rust)
c.showPage()
page(2,'Where the money goes','Follow the money from a wedding to a transfer of control. Death and dissolution require different evidence, decision-makers and safeguards.')
box(147,156,366,66,'Marriage completed','One parish record and a household treasury.',1)
split(222,255)
box(36,255,286,85,'Marriage fee','Fees go to the Dev Treasury. All eligible Kings vote on spending, including payments to themselves.')
box(338,255,286,85,'Household deposits','Anyone can deposit. While both spouses live, the King and Queen must agree to each withdrawal.')
split(340,375,[179,481],481)
box(36,375,286,106,'Divorce or dissolution','The balance goes to the Dev Treasury. The House closes, both spouses are barred from returning and the King loses his vote.',2)
box(338,375,286,106,'First confirmed death','The survivor can withdraw alone. A widowed King keeps his vote. A widowed Queen may remarry. How to verify death remains open.')
link((481,481),(481,510))
box(338,510,286,95,'Both parents deceased','The firstborn has priority. The House can name an heir. Decide which instruction wins and who acts if the heir is a minor.')
link((179,481),(179,510),col=rust)
box(36,510,286,95,'Who can trigger this?','The council can benefit from a dissolution. Blacklisting alone has no defined financial effect. Keep it separate from divorce.',2)
txt(36,648,'Three recommended safeguards',23,'T')
for i,(title,body) in enumerate([
 ('Key loss','Restore signing authority without transferring the balance. A missing wallet is never evidence of death.'),
 ('Remarriage','Keep the old treasury separate. A new spouse should gain no authority over an earlier House just by marrying the survivor.'),
 ('Closing a House','Retire its active status. Keep an auditable history and define what happens to late deposits, pending payments and dependent claims.')]):
 y=689+67*i;txt(36,y,title,14,'B',ink);lines(184,y,437,body,13)
c.showPage()
page(3,'Decisions before real deposits','These are design recommendations. The first three determine who can lose money permanently and should be settled before the next treasury implementation.')
for i,(t,b) in enumerate([
('Dissolution could reward the people judging it','Who proves divorce? Can one spouse trigger forfeiture? Require independent findings, notice, an appeal and a delay. Keep discipline separate. My preference is to return funds under agreed terms and fund the council through fees.'),
('A second marriage changes who can spend','If one King shares a vault with two Queens, can he and one Queen spend the other’s savings? Prefer a separate vault per marriage and one vote per King. Decide whether one divorce disqualifies him across all Houses.'),
('Survivor access can leave the heir nothing','If the survivor withdraws everything, firstborn priority applies to zero. Decide whether to protect a share now, whether a named heir overrides birth order and what happens if the heir dies, is a minor or loses access.'),
('An address cannot establish a distinct person','One person could control the groom and witness wallets or register invented children. Require evidence of independent people, define who can activate dependents and avoid putting children’s identities on a public ledger.'),
('A false death could unlock the entire balance','Require independent verification of the official record, notice and a challenge process. Decide how to handle simultaneous deaths, a missing survivor key and an appeal by the person declared dead.'),
('A high threshold still needs a denominator','For example, nine votes out of ten cast may represent only nine of 100 Kings. Define eligible voters, recusals, evidence, quorum and appeals. Exclude children from automatic penalties for a parent’s conduct.'),
('The current prototype has different rules','v0.1 permits one House per address and ends voting after either death. It lacks the witness, dependent, inheritance, divorce, blacklist and project treasury flows. The new design needs fresh tests and independent review.')]):
 y=162+i*102
 txt(36,y+12,'%02d'%(i+1),13,'B',rust if i<3 else gold);txt(72,y+12,t,15,'B',ink)
 end=lines(72,y+34,545,b,13)
 if end>y+95:print('risk',i,end-y)
c.save()
for i,p in enumerate(fitz.open(F)):p.get_pixmap(matrix=fitz.Matrix(.62,.62)).save('pg%d.png'%i)
