/**
 * Created by Administrator on 2016-7-25.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Button,message} from 'antd';

import SelectPointsModal from '../components/SelectPointsModal';
import SelectPartModal from '../components/SelectPartModal';

class RelevantPointsPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            selectPointsModalVisible: false,
            selectPartModalVisible: false
        }
    }

    render(){
        const {lang} = this.props;
        const {shopId} = this.props.params;
        const {selectPointsModalVisible,selectPartModalVisible} = this.state;
        return (
            <div className='v-page-content'>
                <div className='v-fixture-content-left'></div>
                <div className='v-fixture-tools'>
                    <div className='v-toolbar'>
                        <Button onClick={this.handleShowSelectPartModal.bind(this)}>{lang.addRelatedPart}</Button>
                        <Button onClick={this.handleShowSelectPointsModal.bind(this)}>{lang.addRelatedPoint}</Button>
                        <Button >{lang.cancelRelevance}</Button>
                        <Button >{lang.view}</Button>
                    </div>
                    <SelectPartModal shopId={shopId} title={lang.selectRelatedPart} visible={selectPartModalVisible}
                                     onIsShowModal={this.handleShowOrHideSelectPartModal.bind(this)} onSelected={this.handleGetSelectedPart.bind(this)}></SelectPartModal>
                    <SelectPointsModal shopId={shopId} visible={selectPointsModalVisible} onIsShowModal={this.handleShowOrHideSelectPointsModal.bind(this)}
                                       onSelectPoints={this.handleGetSelectedPoints.bind(this)}></SelectPointsModal>
                </div>
                <div className='v-fixture-content-right'>

                </div>
            </div>
        )
    }

    handleShowSelectPartModal(){
        this.setState({
            selectPartModalVisible: true
        });
    }

    handleShowOrHideSelectPartModal(visible){
        this.setState({
            selectPartModalVisible: visible
        });
    }

    handleGetSelectedPart(partId){
        console.log('partId',partId);
    }

    handleShowSelectPointsModal(){
        this.setState({
            selectPointsModalVisible: true
        });
    }

    handleShowOrHideSelectPointsModal(visible){
        this.setState({
            selectPointsModalVisible: visible
        });
    }

    handleGetSelectedPoints(points){
        console.log('points',points);
    }
}

export default reduxUtility.connectComponent({
    component: RelevantPointsPage,
    stateProps: [
        'lang'
    ],
    actionProps: []
});