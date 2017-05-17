/**
 * Created by Administrator on 2016-7-27.
 */
import React, {Component} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Modal} from 'antd';

import PartsTree from '../components/PartsTree';

class SelectPartModal extends Component {

    constructor(props){
        super(props);
        this.state = {
            partId: null
        }
    }

    render(){
        const {title,visible} = this.props;
        const {partId} = this.state;

        return (
            <Modal maskClosable={false} title={title} visible={visible} onCancel={this.handleCancelModal.bind(this)} onOk={this.handleSureSelectedPart.bind(this)}>
                <PartsTree onlyPart={true} partId={partId} noShowLevel='region' onSelect={this.handleSelectedPartId.bind(this)}></PartsTree>
            </Modal>
        )
    }

    handleSelectedPartId(key){
        if(key && key.length){
            let part = key[0].split('_');
            if(part[0] == 'part'){
                this.setState({
                    partId: part[1]
                });
            }
        }else{
            this.setState({
                partId: ''
            });
        }
    }

    handleSureSelectedPart(){
        const {onSelected,onIsShowModal} = this.props;
        const {partId} = this.state;
        if(onSelected){
            onSelected(partId);
        }
        if(onIsShowModal){
            onIsShowModal(false);
        }
    }

    handleCancelModal(){
        const {onIsShowModal} = this.props;
        if(onIsShowModal){
            onIsShowModal(false);
        }
    }
}

module.exports = SelectPartModal;