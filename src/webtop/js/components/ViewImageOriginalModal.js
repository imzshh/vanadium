/**
 * Created by benyue.liu on 2016/11/1.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Modal,Button,Form,Input,message} from 'antd';

class ViewImageOriginalModal extends Component {

    render(){
        const {lang,visible,image} = this.props;
        if(!image){
            return null;
        }
        let display = 'none';
        if(visible){
            display = 'block';
        }
        return (
            <div className="v-modal-mask" onClick={this.handleCancel.bind(this)} style={{display:display}}>
                <div className="v-modal-content">
                    <img src={'data:image/jpg;base64,' + image}/>
                </div>
            </div>
        )
    }

    handleCancel(){
        const {onShowModal} = this.props;
        if(onShowModal){
            onShowModal(false);
        }
    }
}

export default reduxUtility.connectComponent({
    component: ViewImageOriginalModal,
    stateProps: [
        'lang',
    ],
    actionProps: [
        'setError',
    ]
});