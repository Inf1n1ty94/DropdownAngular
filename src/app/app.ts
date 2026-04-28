import { Component } from '@angular/core';
import { DropdownComponent } from './shared/dropdown/dropdown';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [DropdownComponent], 
  templateUrl: './app.html',
  styleUrls: ['./app.css']
})
export class AppComponent {
  stringOptions = ['Apple', 'Banana', 'Orange'];

  objectOptions = [
    { id: 1, name: 'John' },
    { id: 2, name: 'Jane' },
    { id: 3, name: 'Mike' }
  ];
  
  bigList = Array.from({ length: 10000 }, (_, i) => `Item ${i + 1}`);
}