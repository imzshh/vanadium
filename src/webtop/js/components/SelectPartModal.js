/**
 * Created by Administrator on 2016-7-27.
 */
import React, {Component} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Modal} from 'antd';

import PartsTree from '../components/PartsTree';

class SelectPartModal extends Component {

    render(){
        const {shopId,title,visible} = this.props;

        return (
            <Modal title={title} visible={visible} onCancel={this.handleCancelModal.bind(this)} footer={[]}>
                <PartsTree shopId={shopId} onlyPart={true} noShowLevel='region' onSelect={this.handleSelectedPartId.bind(this)}></PartsTree>
            </Modal>
        )
    }

    handleSelectedPartId(key){
        const {onSelected,onIsShowModal} = this.props;
        if(onSelected){
            onSelected(key);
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