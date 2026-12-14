# Génère les icônes PNG de l'app (même dessin que public/favicon.svg).
# À lancer depuis le dossier du projet, sous Windows :
#   powershell -ExecutionPolicy Bypass -File scripts\generer-icones.ps1

Add-Type -AssemblyName System.Drawing

function Ajouter-RectArrondi($chemin, [float]$x, [float]$y, [float]$l, [float]$h, [float]$r) {
    $d = 2 * $r
    $chemin.AddArc($x, $y, $d, $d, 180, 90)
    $chemin.AddArc($x + $l - $d, $y, $d, $d, 270, 90)
    $chemin.AddArc($x + $l - $d, $y + $h - $d, $d, $d, 0, 90)
    $chemin.AddArc($x, $y + $h - $d, $d, $d, 90, 90)
    $chemin.CloseFigure()
}

function Dessiner-Icone([int]$taille, [string]$fichier) {
    $image = New-Object System.Drawing.Bitmap $taille, $taille
    $g = [System.Drawing.Graphics]::FromImage($image)
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
    # Fond plein (le téléphone arrondit lui-même les coins)
    $g.Clear([System.Drawing.ColorTranslator]::FromHtml('#0f1115'))

    # Coordonnées sur une grille de 100, comme dans favicon.svg
    $k = $taille / 100.0
    $chemin = New-Object System.Drawing.Drawing2D.GraphicsPath
    Ajouter-RectArrondi $chemin (25*$k) (47*$k) (50*$k) (6*$k) (3*$k)   # barre
    Ajouter-RectArrondi $chemin (29*$k) (32*$k) (8*$k) (36*$k) (3*$k)   # disque gauche
    Ajouter-RectArrondi $chemin (63*$k) (32*$k) (8*$k) (36*$k) (3*$k)   # disque droit
    Ajouter-RectArrondi $chemin (21*$k) (37*$k) (6*$k) (26*$k) (3*$k)   # petit disque gauche
    Ajouter-RectArrondi $chemin (73*$k) (37*$k) (6*$k) (26*$k) (3*$k)   # petit disque droit
    $pinceau = New-Object System.Drawing.SolidBrush ([System.Drawing.ColorTranslator]::FromHtml('#22c55e'))
    $g.FillPath($pinceau, $chemin)

    $image.Save($fichier, [System.Drawing.Imaging.ImageFormat]::Png)
    $g.Dispose(); $image.Dispose()
    Write-Output "OK : $fichier"
}

$dossier = Join-Path (Get-Location) 'public'
Dessiner-Icone 192 (Join-Path $dossier 'icon-192.png')
Dessiner-Icone 512 (Join-Path $dossier 'icon-512.png')
Dessiner-Icone 180 (Join-Path $dossier 'apple-touch-icon.png')
