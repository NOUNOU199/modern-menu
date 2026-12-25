import AVFoundation
import AppKit
// enc framesDir audio.wav out.mp4 width bitrate
let a=CommandLine.arguments,W=Int(a[4])!,H=W*16/9,fs=try! FileManager.default.contentsOfDirectory(atPath:a[1]).filter{$0.hasSuffix(".jpg")}.sorted(),out=URL(fileURLWithPath:a[3]);try? FileManager.default.removeItem(at:out)
let w=try! AVAssetWriter(outputURL:out,fileType:.mp4);w.shouldOptimizeForNetworkUse=true
let v=AVAssetWriterInput(mediaType:.video,outputSettings:[AVVideoCodecKey:AVVideoCodecType.h264,AVVideoWidthKey:W,AVVideoHeightKey:H,AVVideoCompressionPropertiesKey:[AVVideoAverageBitRateKey:Int(a[5])!,AVVideoProfileLevelKey:AVVideoProfileLevelH264HighAutoLevel],AVVideoColorPropertiesKey:[AVVideoColorPrimariesKey:AVVideoColorPrimaries_ITU_R_709_2,AVVideoTransferFunctionKey:AVVideoTransferFunction_ITU_R_709_2,AVVideoYCbCrMatrixKey:AVVideoYCbCrMatrix_ITU_R_709_2]])
let ad=AVAssetWriterInputPixelBufferAdaptor(assetWriterInput:v,sourcePixelBufferAttributes:[kCVPixelBufferPixelFormatTypeKey as String:kCVPixelFormatType_32BGRA,kCVPixelBufferWidthKey as String:W,kCVPixelBufferHeightKey as String:H])
let s=AVAssetWriterInput(mediaType:.audio,outputSettings:[AVFormatIDKey:kAudioFormatMPEG4AAC,AVSampleRateKey:48000,AVNumberOfChannelsKey:2,AVEncoderBitRateKey:192000]);w.add(v);w.add(s)
let au=AVURLAsset(url:URL(fileURLWithPath:a[2])),r=try! AVAssetReader(asset:au),o=AVAssetReaderTrackOutput(track:au.tracks(withMediaType:.audio)[0],outputSettings:[AVFormatIDKey:kAudioFormatLinearPCM,AVLinearPCMBitDepthKey:16,AVLinearPCMIsFloatKey:false,AVLinearPCMIsBigEndianKey:false,AVLinearPCMIsNonInterleaved:false]);r.add(o);r.startReading()
w.startWriting();w.startSession(atSourceTime:.zero);let g=DispatchGroup(),q1=DispatchQueue(label:"v"),q2=DispatchQueue(label:"s");var i=0;g.enter();g.enter()
v.requestMediaDataWhenReady(on:q1){while v.isReadyForMoreMediaData{if i>=fs.count{v.markAsFinished();g.leave();return}
 autoreleasepool{let src=CGImageSourceCreateWithURL(URL(fileURLWithPath:a[1]+"/"+fs[i]) as CFURL,nil)!,im=CGImageSourceCreateImageAtIndex(src,0,nil)!;var b:CVPixelBuffer?;CVPixelBufferPoolCreatePixelBuffer(nil,ad.pixelBufferPool!,&b);CVPixelBufferLockBaseAddress(b!,[])
 let c=CGContext(data:CVPixelBufferGetBaseAddress(b!),width:W,height:H,bitsPerComponent:8,bytesPerRow:CVPixelBufferGetBytesPerRow(b!),space:CGColorSpace(name:CGColorSpace.sRGB)!,bitmapInfo:CGImageAlphaInfo.premultipliedFirst.rawValue|CGBitmapInfo.byteOrder32Little.rawValue)!;c.interpolationQuality = .high;c.draw(im,in:CGRect(x:0,y:0,width:W,height:H));CVPixelBufferUnlockBaseAddress(b!,[]);ad.append(b!,withPresentationTime:CMTime(value:Int64(i),timescale:30))};i+=1}}
s.requestMediaDataWhenReady(on:q2){while s.isReadyForMoreMediaData{if let b=o.copyNextSampleBuffer(){s.append(b)}else{s.markAsFinished();g.leave();return}}}
g.wait();let d=DispatchSemaphore(value:0);w.finishWriting{d.signal()};d.wait();print(out.lastPathComponent,w.status == .completed ? "ok":"FAILED \(String(describing:w.error))",fs.count)
