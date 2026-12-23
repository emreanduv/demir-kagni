# Demir Kağnı App Store sayfasını baştan sona hazırlar (CI). legend-heads araclar/asc_hazirla.py düzeni + ilk yayın için eksikler:
# sürüm, derleme, TR/EN metinler, alt başlık, gizlilik/destek, ekran görüntüleri (iPhone 6.7" + iPad 13"), inceleme notu,
# kategori (Oyun > Aksiyon, Macera), yaş derecelendirmesi, içerik hakları, fiyat (ücretsiz indirme), satış bölgeleri (Çin anakarası hariç),
# uygulama içi satın alma "Tam Sürüm" (tek seferlik, 1,99 $; yerelleştirme, fiyat, bölgeler, inceleme görseli).
# GONDER=1 ise (store/MAGAZA 2. satır "gonder") Tam Sürüm'le birlikte incelemeye gönderir; Uygulama Gizliliği formunun API'si yoktur.
import jwt, time, json, os, glob, hashlib, urllib.request, urllib.error
KID=os.environ['ASC_KEY_ID']; ISS=os.environ['ASC_ISSUER_ID']; BUNDLE=os.environ.get('BUNDLE','com.anduv.demirkagni')
VER=os.environ['VERSION']; GONDER=os.environ.get('GONDER')=='1'; EKRAN=os.environ.get('EKRAN','1')=='1'
KEY=os.environ.get('P8') or open(os.path.expanduser(f'~/private_keys/AuthKey_{KID}.p8')).read()
M=json.load(open('store/dk/metin.json')); URL=M['url']; DESTEK=M['destek']; VITRIN='https://emreanduv.github.io/demir-kagni/'
log=[]; out={'adimlar':[]}
def ok(s): out['adimlar'].append(s); print('✓',s)
def tok(): return jwt.encode({'iss':ISS,'iat':int(time.time()),'exp':int(time.time())+900,'aud':'appstoreconnect-v1'},KEY,algorithm='ES256',headers={'kid':KID})
def api(m,p,b=None):
    r=urllib.request.Request('https://api.appstoreconnect.apple.com/'+p,method=m,data=json.dumps(b).encode() if b is not None else None,headers={'Authorization':'Bearer '+tok(),'Content-Type':'application/json'})
    try:
        with urllib.request.urlopen(r) as f: t=f.read(); return json.loads(t) if t else {}
    except urllib.error.HTTPError as e: msg=f'{m} {p} -> {e.code} {e.read().decode()[:4000]}'; log.append(msg); print('✗',msg); return None
def hepsi(p):
    res=[]
    while p:
        r=api('GET',p) or {}; res+=r.get('data',[]); nx=(r.get('links') or {}).get('next'); p=nx.split('api.appstoreconnect.apple.com/')[-1] if nx else None
    return res
def dil(loc): return M['tr'] if loc.startswith('tr') else M['en']
def bitir():
    out['hatalar']=log; json.dump(out,open('durum.json','w'),ensure_ascii=False,indent=1)
def yukle_dosya(post_path, rel, rel_type, rel_id, f, typ):
    b=open(f,'rb').read()
    r=api('POST',post_path,{'data':{'type':typ,'attributes':{'fileName':os.path.basename(f),'fileSize':len(b)},'relationships':{rel:{'data':{'type':rel_type,'id':rel_id}}}}})
    if not r: return False
    sid=r['data']['id']
    for op in r['data']['attributes']['uploadOperations']:
        q=urllib.request.Request(op['url'],method=op['method'],data=b[op['offset']:op['offset']+op['length']],headers={h['name']:h['value'] for h in op['requestHeaders']})
        urllib.request.urlopen(q).read()
    return api('PATCH',f'{post_path}/{sid}',{'data':{'type':typ,'id':sid,'attributes':{'uploaded':True,'sourceFileChecksum':hashlib.md5(b).hexdigest()}}}) is not None

try:
    APP=api('GET',f'v1/apps?filter[bundleId]={BUNDLE}')['data'][0]; AID=APP['id']; AD=APP['attributes']['name']
    TER=[t['id'] for t in hepsi('v1/territories?limit=200')]; SATIS=[t for t in TER if t!='CHN']
    # --- içerik hakları
    if api('PATCH',f'v1/apps/{AID}',{'data':{'type':'apps','id':AID,'attributes':{'contentRightsDeclaration':'DOES_NOT_USE_THIRD_PARTY_CONTENT'}}}) is not None: ok('içerik hakları: üçüncü taraf içerik yok')

    # --- sürüm
    vs=api('GET',f'v1/apps/{AID}/appStoreVersions?filter[platform]=IOS&limit=10')['data']
    out['surumler']=[[x['attributes']['versionString'],x['attributes']['appStoreState']] for x in vs]
    v=next((x for x in vs if x['attributes']['appStoreState'] in ('PREPARE_FOR_SUBMISSION','DEVELOPER_REJECTED','REJECTED','METADATA_REJECTED','INVALID_BINARY')),None)
    if not v:
        r=api('POST','v1/appStoreVersions',{'data':{'type':'appStoreVersions','attributes':{'platform':'IOS','versionString':VER},'relationships':{'app':{'data':{'type':'apps','id':AID}}}}})
        v=r and r['data']
    VID=v['id']
    api('PATCH',f'v1/appStoreVersions/{VID}',{'data':{'type':'appStoreVersions','id':VID,'attributes':{'versionString':VER,'copyright':'2026 Mr. Anduv!','releaseType':'AFTER_APPROVAL'}}})
    ok(f"sürüm {v['attributes']['versionString']} ({v['attributes']['appStoreState']}) -> {VER}")
    ILK=all(s[1]!='READY_FOR_SALE' for s in out['surumler'])

    # --- derleme: bu sürümün en yeni VALID derlemesi (en çok 40 dk bekle)
    b=None
    for i in range(80):
        bs=(api('GET',f'v1/builds?filter[app]={AID}&filter[preReleaseVersion.version]={VER}&sort=-uploadedDate&limit=5') or {}).get('data',[])
        b=next((x for x in bs if x['attributes']['processingState']=='VALID'),None)
        if b or not bs and i>3: break
        time.sleep(30)
    if b:
        if b['attributes'].get('usesNonExemptEncryption') is None: api('PATCH',f"v1/builds/{b['id']}",{'data':{'type':'builds','id':b['id'],'attributes':{'usesNonExemptEncryption':False}}})
        if api('PATCH',f'v1/appStoreVersions/{VID}/relationships/build',{'data':{'type':'builds','id':b['id']}}) is not None: ok(f"derleme {VER} ({b['attributes']['version']}) bağlandı")
    else: log.append(f'{VER} sürümünün VALID derlemesi yok')

    # --- uygulama bilgisi: kategori, yaş, alt başlık, gizlilik
    infos=api('GET',f'v1/apps/{AID}/appInfos')['data']
    info=next((i for i in infos if i['attributes'].get('appStoreState')!='READY_FOR_SALE' and i['attributes'].get('state')!='READY_FOR_DISTRIBUTION'),infos[0]); IID=info['id']
    if api('PATCH',f'v1/appInfos/{IID}',{'data':{'type':'appInfos','id':IID,'relationships':{
        'primaryCategory':{'data':{'type':'appCategories','id':'GAMES'}},
        'primarySubcategoryOne':{'data':{'type':'appCategories','id':'GAMES_ACTION'}},
        'primarySubcategoryTwo':{'data':{'type':'appCategories','id':'GAMES_ADVENTURE'}}}}}) is not None: ok('kategori: Oyunlar > Aksiyon, Macera')
    ar=api('GET',f'v1/appInfos/{IID}/ageRatingDeclaration')
    if ar and ar.get('data'):
        AR=ar['data']['id']; mevcut=ar['data']['attributes']; yas_ok=0
        ENUM={'alcoholTobaccoOrDrugUseOrReferences':'NONE','contests':'NONE','gamblingSimulated':'NONE','horrorOrFearThemes':'NONE',
               'matureOrSuggestiveThemes':'NONE','medicalOrTreatmentInformation':'NONE','profanityOrCrudeHumor':'NONE',
               'sexualContentGraphicAndNudity':'NONE','sexualContentOrNudity':'NONE','violenceCartoonOrFantasy':'FREQUENT_OR_INTENSE',
               'violenceRealistic':'NONE','violenceRealisticProlongedGraphicOrSadistic':'NONE','gunsOrOtherWeapons':'FREQUENT_OR_INTENSE'}
        ATLA={'ageRatingOverride','ageRatingOverrideV2','developerAgeRatingInfoUrl','gracRatingClassificationNumber','kidsAgeBand','koreaAgeRatingOverride'}
        at={k:(ENUM[k] if k in ENUM else False) for k in mevcut if k not in ATLA}
        import re as _re
        for deneme in range(6):
            n0=len(log); r=api('PATCH',f'v1/ageRatingDeclarations/{AR}',{'data':{'type':'ageRatingDeclarations','id':AR,'attributes':at}})
            if r is not None: yas_ok=len(at); break
            hata=' '.join(log[n0:]); bad=set(_re.findall(r'"pointer" : "/data/attributes/(\w+)"',hata))
            if not bad: break
            for k in bad:
                if k not in at: continue
                at[k]= 'NONE' if isinstance(at[k],bool) else (False if k not in ENUM else at[k])
        out['yas_alanlari']=sorted(mevcut.keys()); out['yas_cevap']=at if yas_ok else None; ok(f'yaş derecelendirmesi: {yas_ok} cevap (çizgi film şiddeti ve silah sık; gerçekçi şiddet, kumar, sohbet yok)')
    ils=api('GET',f'v1/appInfos/{IID}/appInfoLocalizations')['data']
    if not any(l['attributes']['locale'].startswith('en') for l in ils):
        r=api('POST','v1/appInfoLocalizations',{'data':{'type':'appInfoLocalizations','attributes':{'locale':'en-US','name':AD,'subtitle':M['en']['subtitle'],'privacyPolicyUrl':URL},'relationships':{'appInfo':{'data':{'type':'appInfos','id':IID}}}}})
        if r: ils.append(r['data']); ok('en-US bilgi sayfası açıldı')
    for l in ils:
        if api('PATCH',f'v1/appInfoLocalizations/{l["id"]}',{'data':{'type':'appInfoLocalizations','id':l['id'],'attributes':{'subtitle':dil(l['attributes']['locale'])['subtitle'],'privacyPolicyUrl':URL}}}) is not None: ok('alt başlık + gizlilik '+l['attributes']['locale'])

    # --- sürüm metinleri
    locs=api('GET',f'v1/appStoreVersions/{VID}/appStoreVersionLocalizations')['data']
    for loc,kod in (('tr','tr'),('en-US','en')):
        if not any(l['attributes']['locale'].startswith(kod) for l in locs):
            r=api('POST','v1/appStoreVersionLocalizations',{'data':{'type':'appStoreVersionLocalizations','attributes':{'locale':loc,'description':M[kod]['description'],'keywords':M[kod]['keywords']},'relationships':{'appStoreVersion':{'data':{'type':'appStoreVersions','id':VID}}}}})
            if r: locs.append(r['data']); ok(f'{loc} sürüm sayfası açıldı')
    for l in locs:
        d=dil(l['attributes']['locale'])
        a={k:d[k] for k in ('description','keywords','promotionalText')}; a.update(supportUrl=DESTEK,marketingUrl=VITRIN)
        if not ILK: a['whatsNew']=d['whatsNew']
        if api('PATCH',f'v1/appStoreVersionLocalizations/{l["id"]}',{'data':{'type':'appStoreVersionLocalizations','id':l['id'],'attributes':a}}) is not None: ok('metin '+l['attributes']['locale'])

    # --- ekran görüntüleri
    if EKRAN:
        HEDEF={'APP_IPHONE_67':'iphone','APP_IPAD_PRO_3GEN_129':'ipad'}
        for l in locs:
            kod='tr' if l['attributes']['locale'].startswith('tr') else 'en'
            sets=api('GET',f'v1/appStoreVersionLocalizations/{l["id"]}/appScreenshotSets?limit=50')['data']
            for s in sets:
                for sc in api('GET',f'v1/appScreenshotSets/{s["id"]}/appScreenshots?limit=50')['data']: api('DELETE',f'v1/appScreenshots/{sc["id"]}')
            var={s['attributes']['screenshotDisplayType']:s['id'] for s in sets}
            for disp,on in HEDEF.items():
                SID=var.get(disp)
                if not SID:
                    r=api('POST','v1/appScreenshotSets',{'data':{'type':'appScreenshotSets','attributes':{'screenshotDisplayType':disp},'relationships':{'appStoreVersionLocalization':{'data':{'type':'appStoreVersionLocalizations','id':l['id']}}}}})
                    if not r: continue
                    SID=r['data']['id']
                n=sum(yukle_dosya('v1/appScreenshots','appScreenshotSet','appScreenshotSets',SID,f,'appScreenshots') for f in sorted(glob.glob(f'store/dk/ekran/{on}-{kod}-*.jpg')))
                ok(f"{l['attributes']['locale']} {on}: {n} görsel")

    # --- inceleme notu
    rd=api('GET',f'v1/appStoreVersions/{VID}/appStoreReviewDetail')
    at={'notes':M['inceleme_notu'],'demoAccountRequired':False}
    # iletişim: Emre'nin Malazgirt Akıncıları'na kendi girdiği bilgiler (değerler yazdırılmaz, depoya girmez)
    for x in (api('GET','v1/apps/6822718671/appStoreVersions?limit=5') or {}).get('data',[]):
        d=api('GET',f"v1/appStoreVersions/{x['id']}/appStoreReviewDetail")
        a0=(d or {}).get('data') and d['data']['attributes']
        if a0 and a0.get('contactPhone'):
            at.update({k:a0[k] for k in ('contactFirstName','contactLastName','contactPhone','contactEmail') if a0.get(k)}); ok('inceleme iletişimi Malazgirt kaydından alındı'); break
    if rd and rd.get('data'): r=api('PATCH',f"v1/appStoreReviewDetails/{rd['data']['id']}",{'data':{'type':'appStoreReviewDetails','id':rd['data']['id'],'attributes':at}})
    else: r=api('POST','v1/appStoreReviewDetails',{'data':{'type':'appStoreReviewDetails','attributes':dict(at,contactFirstName='Emre',contactLastName='Anduv',contactEmail='emreanduvart@gmail.com'),'relationships':{'appStoreVersion':{'data':{'type':'appStoreVersions','id':VID}}}}})
    if r is not None:
        ok('inceleme notu'); a=r['data']['attributes']; out['inceleme_iletisim']={k:bool(a.get(k)) for k in ('contactFirstName','contactLastName','contactPhone','contactEmail')}

    # --- fiyat: ücretsiz indirme (satış oyun içinde Tam Sürüm ile)
    mp=api('GET',f'v1/appPriceSchedules/{AID}/manualPrices?include=appPricePoint&limit=5')
    if not (mp and mp.get('data')):
        pps=hepsi(f'v1/apps/{AID}/appPricePoints?filter[territory]=USA&limit=200')
        free=next((p for p in pps if float(p['attributes']['customerPrice'])==0),None)
        if free and api('POST','v1/appPriceSchedules',{'data':{'type':'appPriceSchedules','relationships':{'app':{'data':{'type':'apps','id':AID}},'baseTerritory':{'data':{'type':'territories','id':'USA'}},'manualPrices':{'data':[{'type':'appPrices','id':'${f}'}]}}},
            'included':[{'type':'appPrices','id':'${f}','attributes':{'startDate':None},'relationships':{'appPricePoint':{'data':{'type':'appPricePoints','id':free['id']}}}}]}) is not None: ok('indirme ücretsiz (Tam Sürüm 1,99 $ oyun içinde)')
    else: ok('indirme fiyatı zaten ayarlı')

    # --- satış bölgeleri (Çin anakarası hariç: oyun lisansı gerekir)
    av=api('GET',f'v1/apps/{AID}/appAvailabilityV2')
    if not (av and av.get('data')):
        inc=[{'type':'territoryAvailabilities','id':'${'+t+'}','attributes':{'available':t!='CHN'},'relationships':{'territory':{'data':{'type':'territories','id':t}}}} for t in TER]
        if api('POST','v2/appAvailabilities',{'data':{'type':'appAvailabilities','attributes':{'availableInNewTerritories':True},'relationships':{'app':{'data':{'type':'apps','id':AID}},'territoryAvailabilities':{'data':[{'type':'territoryAvailabilities','id':x['id']} for x in inc]}}},'included':inc}) is not None: ok(f'{len(SATIS)} bölgede satış (Çin anakarası hariç)')
    else: ok('satış bölgeleri zaten ayarlı')

    # --- Tam Sürüm (uygulama içi, tek seferlik)
    I=M['iap']; PID=I['productId']
    iaps=(api('GET',f'v1/apps/{AID}/inAppPurchasesV2?filter[productId]={PID}') or {}).get('data',[])
    if iaps: iap=iaps[0]
    else:
        r=api('POST','v2/inAppPurchases',{'data':{'type':'inAppPurchases','attributes':{'name':I['name'],'productId':PID,'inAppPurchaseType':'NON_CONSUMABLE','familySharable':False,
              'reviewNote':'Unlocks stages 39-1923. The first 38 stages are free; tap a stage from 39 on in CAMPAIGN, or open Settings (gear) > Full Version. Restore purchase is in Settings.'},
              'relationships':{'app':{'data':{'type':'apps','id':AID}}}}})
        iap=r and r['data']
    if iap:
        IP=iap['id']; ok(f"Tam Sürüm {PID} ({iap['attributes'].get('state')})")
        il=(api('GET',f'v2/inAppPurchases/{IP}/inAppPurchaseLocalizations') or {}).get('data',[])
        for loc,kod in (('tr','tr'),('en-US','en')):
            var=next((x for x in il if x['attributes']['locale'].startswith(kod)),None); at=I[kod]
            if var: api('PATCH',f"v1/inAppPurchaseLocalizations/{var['id']}",{'data':{'type':'inAppPurchaseLocalizations','id':var['id'],'attributes':at}})
            elif api('POST','v1/inAppPurchaseLocalizations',{'data':{'type':'inAppPurchaseLocalizations','attributes':dict(at,locale=loc),'relationships':{'inAppPurchaseV2':{'data':{'type':'inAppPurchases','id':IP}}}}}) is not None: ok('Tam Sürüm metni '+loc)
        ps=api('GET',f'v2/inAppPurchases/{IP}/iapPriceSchedule')
        if not (ps and ps.get('data')):
            pps=hepsi(f'v2/inAppPurchases/{IP}/pricePoints?filter[territory]=USA&limit=200')
            pp=next((p for p in pps if p['attributes']['customerPrice'] in ('1.99','1.990')),None)
            if pp and api('POST','v1/inAppPurchasePriceSchedules',{'data':{'type':'inAppPurchasePriceSchedules','relationships':{'inAppPurchase':{'data':{'type':'inAppPurchases','id':IP}},'baseTerritory':{'data':{'type':'territories','id':'USA'}},'manualPrices':{'data':[{'type':'inAppPurchasePrices','id':'${p}'}]}}},
                'included':[{'type':'inAppPurchasePrices','id':'${p}','attributes':{'startDate':None},'relationships':{'inAppPurchasePricePoint':{'data':{'type':'inAppPurchasePricePoints','id':pp['id']}}}}]}) is not None: ok('Tam Sürüm fiyatı 1,99 $ (diğer ülkeler Apple eşdeğeri)')
        else: ok('Tam Sürüm fiyatı zaten ayarlı')
        ia=api('GET',f'v2/inAppPurchases/{IP}/inAppPurchaseAvailability')
        if not (ia and ia.get('data')):
            if api('POST','v1/inAppPurchaseAvailabilities',{'data':{'type':'inAppPurchaseAvailabilities','attributes':{'availableInNewTerritories':True},'relationships':{'inAppPurchase':{'data':{'type':'inAppPurchases','id':IP}},'availableTerritories':{'data':[{'type':'territories','id':t} for t in SATIS]}}}}) is not None: ok('Tam Sürüm satış bölgeleri')
        rs=api('GET',f'v2/inAppPurchases/{IP}/appStoreReviewScreenshot')
        if not (rs and rs.get('data')):
            if yukle_dosya('v1/inAppPurchaseAppStoreReviewScreenshots','inAppPurchaseV2','inAppPurchases',IP,'store/dk/iap-inceleme.jpg','inAppPurchaseAppStoreReviewScreenshots'): ok('Tam Sürüm inceleme görseli')
        out['tam_surum_durum']=(api('GET',f'v2/inAppPurchases/{IP}') or {}).get('data',{}).get('attributes',{}).get('state')
    # --- incelemeye gönder (yalnız store/MAGAZA ikinci satırı "gonder" ise; Emre'nin isteği, 2 Ara 2026)
    if GONDER and iap:
        st=(api('GET',f'v2/inAppPurchases/{IP}') or {}).get('data',{}).get('attributes',{}).get('state')
        iok=st not in ('MISSING_METADATA','DEVELOPER_ACTION_NEEDED')
        if st=='READY_TO_SUBMIT':
            iok=api('POST','v1/inAppPurchaseSubmissions',{'data':{'type':'inAppPurchaseSubmissions','relationships':{'inAppPurchaseV2':{'data':{'type':'inAppPurchases','id':IP}}}}}) is not None
            if iok: ok('Tam Sürüm incelemeye eklendi')
        if not iok: ok('Tam Sürüm eklenemedi; sürüm gönderilmedi')
        else:
            acik=[x for x in (api('GET',f'v1/reviewSubmissions?filter[app]={AID}&filter[platform]=IOS&limit=10') or {}).get('data',[]) if x['attributes']['state'] in ('READY_FOR_REVIEW','UNRESOLVED_ISSUES')]
            RS=acik[0]['id'] if acik else ((api('POST','v1/reviewSubmissions',{'data':{'type':'reviewSubmissions','attributes':{'platform':'IOS'},'relationships':{'app':{'data':{'type':'apps','id':AID}}}}}) or {}).get('data') or {}).get('id')
            if RS:
                items=(api('GET',f'v1/reviewSubmissions/{RS}/items') or {}).get('data',[])
                if not items: api('POST','v1/reviewSubmissionItems',{'data':{'type':'reviewSubmissionItems','relationships':{'reviewSubmission':{'data':{'type':'reviewSubmissions','id':RS}},'appStoreVersion':{'data':{'type':'appStoreVersions','id':VID}}}}})
                if api('PATCH',f'v1/reviewSubmissions/{RS}',{'data':{'type':'reviewSubmissions','id':RS,'attributes':{'submitted':True}}}) is not None: ok('İNCELEMEYE GÖNDERİLDİ')
    out['son']=[x['attributes']['versionString']+' '+x['attributes']['appStoreState'] for x in api('GET',f'v1/apps/{AID}/appStoreVersions?filter[platform]=IOS&limit=3')['data']]
finally:
    bitir()
