let draggables = document.querySelectorAll('.draggable');
const dropzones = document.querySelectorAll('.dropzone');
const startScreen = document.getElementById('start-screen');
const endScreen = document.getElementById('end-screen');
const errorCounters = document.querySelectorAll('.error-counter')

const draggablesAmount = draggables.length;
let itemHoldingId;
let currentCollidingZone = null;
let isHolding = Boolean;
let errorCount = 0;
let isItensShuffled = false;

/*=========================
           START
=========================*/
function PositionItens() {
    
    //Embaralha os itens na lista
    let currentIndex = draggables.length - 1;
    let draggablesArray = Array.from(draggables);
    
    if(!isItensShuffled) {
        while (currentIndex > 0) {
            let randomIndex = Math.floor(Math.random() * currentIndex + 1);
            
            [draggablesArray[currentIndex], draggablesArray[randomIndex]] =
            [draggablesArray[randomIndex], draggablesArray[currentIndex]];
            currentIndex--;
        }
        draggables = draggablesArray;
        isItensShuffled = true;
    }
    
    //Organiza os itens
    const screenHeight = window.innerHeight;
    const screenWidth = window.innerWidth;

    draggables.forEach((item, index) => {
        item.style.top = screenHeight/2 - (item.offsetHeight/2) + 'px'
        item.style.left = ((screenWidth * (index + 1) / (1 + draggablesAmount)) - (item.offsetWidth/2)) + 'px'
        index++;
    })
}
PositionItens();

draggables.forEach(item => { item.classList.add('disabled')})

/*=========================
          ACTIONS
=========================*/
function ItemMove(item) {
    item.dataset.originalParent = item.parentElement.id;
    itemHoldingId = item.id;

    dropzones.forEach(zone => {
        const gif = zone.querySelector('.gif-lixeira');
        const isCollidingNow = IsColliding(item, zone);
        const wasColliding = zone.getAttribute("isBeingCollided") == "true";

        zone.setAttribute("isBeingCollided", isCollidingNow);

        //Entrou em colisão com a lixeira
        if (isCollidingNow && currentCollidingZone != zone) {
            //Animação
            if (currentCollidingZone) {
                const prevGif = currentCollidingZone.querySelector('.gif-lixeira');
                prevGif.src = prevGif.getAttribute('data-close');
                currentCollidingZone.setAttribute("isBeingCollided", false);
            }
            currentCollidingZone = zone;
            gif.src = gif.getAttribute('data-open');
        }

        //Saiu da colisão com a lixeira
        if (!isCollidingNow && wasColliding && currentCollidingZone == zone) {
            //Animação
            gif.src = gif.getAttribute('data-close');
            currentCollidingZone = null;
        }
    })
}

function IsColliding(element1, element2) {
    const col1 = element1.getBoundingClientRect();
    const col2 = element2.getBoundingClientRect();

    return !( 
        col1.top > col2.bottom ||
        col1.bottom < col2.top ||
        col1.left > col2.right ||
        col1.right < col2.left
    )
}

function dropItemInTrash(item) {
    if (currentCollidingZone != null) {
        dropzones.forEach(zone => {
            const gif = zone.querySelector('.gif-lixeira');
            
            if (zone.getAttribute("isBeingCollided") == "true") {
                gif.src = gif.getAttribute('data-close');
                
                if (zone.getAttribute("data-accept") == itemHoldingId) {
                    item.remove();
                    verifyEndGame();
                }
                else {
                    errorCount++;
                    errorCounters.forEach(errorCounter => {
                        errorCounter.textContent = errorCount;
                    })
                }
                
                zone.setAttribute("isBeingCollided", false)
            }
        })
    }
}

function StartGame() {
    startScreen.classList.add('disabled')
    draggables.forEach(item => { item.classList.remove('disabled')})
}
function verifyEndGame() {
    currentDraggables = document.querySelectorAll('.draggable');

    if (currentDraggables.length == 0) {
        endScreen.classList.remove('disabled');
    }
}
function RestartGame() {
    location.reload();
}
/*=========================
         PC INPUTS
=========================*/
draggables.forEach(item => {
    item.addEventListener('mousedown', () => {
        isHolding = true;
    })

    item.addEventListener('mousemove', event => {
        if (isHolding == true) {
            item.style.left = event.clientX - 100 + 'px';
            item.style.top = event.clientY - 160 + 'px';
            
            ItemMove(item);
        }

    })

    item.addEventListener('mouseup', () => {
        isHolding = false;
        dropItemInTrash(item);
        PositionItens();
    })
})

/*=========================
       MOBILE INPUTS
=========================*/
draggables.forEach(item => {
    item.addEventListener('touchmove', event => {
        isHolding = true;
        let touchLocation = event.targetTouches[0]
        item.style.left = touchLocation.pageX - 100 + 'px';
        item.style.top = touchLocation.pageY - 160 + 'px';

        ItemMove(item)
    });

    item.addEventListener('touchend', () => {
        isHolding = false;
        dropItemInTrash(item);
        PositionItens();
    });
});


/*
dropzones.forEach(zone => {
    const gif = zone.querySelector('.gif-lixeira');

    zone.addEventListener('dragenter', () => {
        zone.style.borderColor = '#0f0';
        if (gif) {
            gif.src = '';
            gif.src = gif.getAttribute('data-open');
        }
    });

    zone.addEventListener('dragover', event => {
        event.preventDefault();
    });

    zone.addEventListener('dragleave', () => {
        zone.style.borderColor = 'transparent';
        if (gif) {
            gif.src = '';
            gif.src = gif.getAttribute('data-close');
        }
    });

    zone.addEventListener('drop', event => {
        event.preventDefault();
        const droppedId = event.dataTransfer.getData('text/plain');
        const acceptedId = zone.getAttribute('data-accept');

        if (droppedId === acceptedId) {
            const droppedEl = document.getElementById(droppedId);
            droppedEl.remove();
            zone.style.borderColor = 'transparent';
        } else {
            alert('Lixeira errada!');
            zone.style.borderColor = 'red';
            setTimeout(() => {
            zone.style.borderColor = 'transparent';
            }, 1000);
        }

        if (gif) {
            setTimeout(() => {
            gif.src = '';
            gif.src = gif.getAttribute('data-default');
            }, 800);
        }
    });
});
*/