import com.android.apksig.ApkSigner;
import com.android.apksig.ApkVerifier;
import java.io.File;
import java.io.FileInputStream;
import java.nio.file.Files;
import java.security.KeyStore;
import java.security.MessageDigest;
import java.security.PrivateKey;
import java.security.cert.X509Certificate;
import java.util.HexFormat;
import java.util.List;

/** Signs an APK and checks the result. Run by sign.sh. */
public class Sign {
    public static void main(String[] a) throws Exception {
        char[] pass = Files.readString(new File(a[1]).toPath()).trim().toCharArray();
        KeyStore k = KeyStore.getInstance("PKCS12");
        try (FileInputStream in = new FileInputStream(a[0])) { k.load(in, pass); }
        X509Certificate cert = (X509Certificate) k.getCertificate("slidebeta");
        var signer = new ApkSigner.SignerConfig.Builder("slidebeta", (PrivateKey) k.getKey("slidebeta", pass), List.of(cert)).build();
        new ApkSigner.Builder(List.of(signer)).setInputApk(new File(a[2])).setOutputApk(new File(a[3])).setV1SigningEnabled(false).setV2SigningEnabled(true).setV3SigningEnabled(true).build().sign();
        var r = new ApkVerifier.Builder(new File(a[3])).build().verify();
        if (!r.isVerified()) throw new IllegalStateException("signature check failed: " + r.getErrors());
        System.out.println("Signed. Certificate SHA-256: " + HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(cert.getEncoded())));
    }
}
