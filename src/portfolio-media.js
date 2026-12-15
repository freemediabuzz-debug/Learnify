// IDs checked against the studio channel handles and the Facebook page.
const verified = new Map(Object.entries({
  "vAgumV-abVo": "Beyond Discovery",
  "RNkcMl15SQA": "Beyond Discovery",
  "mYYskI8h8VY": "Vintage Expose",
  "0fZ8795HgGA": "Beyond Discovery",
  "SIjv6koMY0M": "Beyond Discovery",
  "yRQCuAgZKBk": "Beyond Discovery",
  "vatKLElQ-7E": "Beyond Discovery",
  "uXs_xjcmXQ8": "Beyond Discovery",
  "U3TvTmgDBbg": "Vintage Expose",
  "LoxO4lbUq28": "Vintage Expose",
  "knbm9nCWN4Q": "Beyond Discovery",
  "SopWMeWDCc8": "Beyond Discovery",
  "d1QRTQk5pAk": "Vintage Expose",
  "bzy2oWyFL6A": "Vintage Discovery",
  "3S1GZIY7YYc": "Vintage Discovery",
  "sNkAV58IVjU": "Beyond Discovery",
  "bwprrp3HgH4": "Beyond Discovery",
  "QbIpLAsQ_lo": "Beyond Discovery",
  "vVzy_XzFC3o": "Beyond Discovery",
  "BVAOn6M0-Ek": "Beyond Discovery",
  "2460008961198790": "Hidden History USA",
  "xKUCyTu4za8": "Vintage Discovery",
  "xA3s8WYPZTo": "Vintage Expose",
  "O8l427yNdtI": "Vintage Expose",
  "9S9om0Fm2zE": "Vintage Discovery",
  "U4PoMggbig0": "Vintage Expose",
  "kF6NcK8Oa2U": "Beyond Discovery",
  "Oi7vld-aEKQ": "Beyond Discovery",
  "sTq0ylHy6jQ": "Beyond Discovery",
  "UaVOOWZdFlg": "Beyond Discovery",
  "OSoFXqS7mZA": "Beyond Discovery",
  "Zha7qQY51p0": "Beyond Discovery",
  "M3bY3t737eA": "Beyond Discovery",
  "yGgYESBlkKM": "Vintage Expose",
  "SKxX-g0_UnA": "Vintage Expose",
  "UFZhLs1UIZI": "Beyond Discovery",
  "2302885823613619": "Hidden History USA",
  "pPsG_oUMr0E": "Beyond Discovery",
  "NlhkChj-7ZY": "Beyond Discovery",
  "1162836062950201": "Hidden History USA",
  "kXxUOTy2jFo": "Vintage Expose",
  "mbCspItxveo": "Beyond Discovery",
  "KyufYXZ7IJo": "Beyond Discovery",
  "JCX6Qcuphvk": "Vintage Expose",
  "5xOp1xs6NHQ": "Beyond Discovery",
  "2YEclnhuzkA": "Vintage Discovery",
  "FYEfAtPXO5U": "Vintage Discovery",
  "F7QFR5cK1Ic": "Beyond Discovery",
  "JUOtxtn7yEw": "Vintage Expose",
  "4YYkxB9zoOs": "Beyond Discovery",
  "7CiUp7jomBQ": "Beyond Discovery",
  "AZamNsyderY": "Vintage Expose",
  "phrd4B4Hld8": "Beyond Discovery"
}));

export function portfolioMedia({id,channel}) {
  if (!verified.has(id) || verified.get(id)!==channel) throw Error('Unverified portfolio video '+id);
  const facebook = channel==='Hidden History USA';
  const url = facebook ? 'https://www.facebook.com/reel/'+id+'/' : 'https://www.youtube.com/watch?v='+id;
  const embed = facebook ? 'https://www.facebook.com/plugins/video.php?height=314&href='+encodeURIComponent(url)+'&show_text=false&width=560&t=0' : 'https://www.youtube-nocookie.com/embed/'+id+'?rel=0';
  return {url,embed,platform:facebook?'Facebook':'YouTube'};
}
