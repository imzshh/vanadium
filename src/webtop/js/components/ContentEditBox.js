/**
 * Created by benyue.liu on 2016/11/7.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';

class ContentEditBox extends Component {

    render() {
        const {lang,value} = this.props;
        return (
            <p data-value={value} id='content' contentEditable="true" className="v-p-content"
               onBlur={(e) => {this.handleTextValueChange(e)}}>
            </p>
        )
    }

    componentDidMount(){
        const {id} = this.props;
        const eleObj = document.getElementById('content'+ id);
        console.log('eleObj',eleObj);
        eleObj.innerHTML = eleObj.getAttribute('data-value');
    }

    componentDidUpdate(){
        const {id} = this.props;
        const eleObj = document.getElementById('content'+ id);
        console.log('eleObj22',eleObj);
        eleObj.innerHTML = eleObj.getAttribute('data-value');
    }


    handleTextValueChange(e){
        const {onChange} = this.props;
        if(onChange){
            const textObj = {
                sectionType: 'text',
                content: e.target.innerHTML
            };
            onChange(textObj);
        }
    }
}

export default reduxUtility.connectComponent({
    component: ContentEditBox,
    stateProps: [
        'lang'
    ],
    actionProps: []
});