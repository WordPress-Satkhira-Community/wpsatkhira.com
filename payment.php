<?php
    $product_id         = '40970';
    $product_public_key = 'pk_a5ccfe5aa743ae44cad0865104882';
    $product_secret_key = 'sk_hAXOMg1Q+B]?;@A;GZN&QxY(RDnav';
    $timestamp          = time();
    
    $token = md5(
        $timestamp .
        $product_id .
        $product_secret_key .
        $product_public_key .
        'checkout'
    );
?>
const freemiusToken = {
    token: '<?php echo $token; ?>',
    ctx: '<?php echo $timestamp; ?>'
};