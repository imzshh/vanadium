/**
 * Created by Administrator on 2016-7-25.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Button,Modal,message} from 'antd';

const confirm = Modal.confirm;

import SelectPointsModal from '../components/SelectPointsModal';
import RelatedPartAndDimensionTree from '../components/RelatedPartAndDimensionTree';
import * as relatedApi from '../apis/relatedApi';

class RelatedDimensionPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            selectPointsModalVisible: false,
            relatedData: null,
            relatedDimensionId: null
        }
    }

    render(){
        const {lang} = this.props;
        const {shopId} = this.props.params;
        const {selectPointsModalVisible,relatedData,relatedDimensionId} = this.state;
        return (
            <div className='v-page-content v-hide-left-nav'>
                <div className='v-fixture-content-left'></div>
                <div className='v-fixture-tools'>
                    <div className='v-toolbar'>
                        <Button onClick={this.handleShowSelectPointsModal.bind(this)}>{lang.addRelatedPoint}</Button>
                        <Button onClick={this.handleDeleteSelectedRelatedDimension.bind(this)}>{lang.cancelRelatedDimension}</Button>
                        <Button >{lang.view}</Button>
                    </div>
                    <SelectPointsModal shopId={shopId} visible={selectPointsModalVisible} onIsShowModal={this.handleShowOrHideSelectPointsModal.bind(this)}
                                       onSelectPoints={this.handleGetSelectedPoint.bind(this)}></SelectPointsModal>
                </div>
                <div className='v-fixture-content-right'>
                    <RelatedPartAndDimensionTree shopId={shopId} data={relatedData} showDimension={true} dimensionId={relatedDimensionId}
                                                 onSelect={this.handleGetSelectedRelatedDimension.bind(this)}></RelatedPartAndDimensionTree>
                </div>
            </div>
        )
    }

    componentDidMount(){
        this.getRelatedData();
        const {groups, listGroupsRequest} = this.props;
        if (!groups.count()) {
            listGroupsRequest();
        }
    }

    handleDeleteSelectedRelatedDimension(){
        const {lang} = this.props;
        const {relatedDimensionId} = this.state;
        if(relatedDimensionId){
            confirm({
                title: lang.sureDeleteSelectedRelatedDimension,
                onOk:() => {
                    this.deleteRelatedDimension(relatedDimensionId);
                },
                onCancel:() => {}
            });
        }else{
            message.error(lang.noSelectedRelatedDimension);
        }
    }

    handleGetSelectedRelatedDimension(key){
        const {relatedDimensionId} = this.state;
        let dimensionId = null;
        if(key[0]){
            let dimension = key[0].split('_');
            if(dimension[0] == 'dimension'){
                if(relatedDimensionId != dimension[1]){
                    dimensionId = dimension[1];
                }
            }
        }
        this.setState({
            relatedDimensionId: dimensionId
        });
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

    handleGetSelectedPoint(dimensionId){
        if(dimensionId){
            this.putRelatedDimension(dimensionId);
        }
    }

    putRelatedDimension(dimensionId){
        const {fixtureId} = this.props.params;
        const {lang} = this.props;
        if(fixtureId && !isNaN(parseInt(fixtureId))){
            relatedApi.putRelatedDimension({fixtureId,dimensionId}).then(({request,body}) => {
                message.success(lang.addSuccessfully);
            }).then(() => {
                this.getRelatedData();
            }).catch(err => {
                this.props.setError(err);
            });
        }else{
            message.error(lang.noSelectedFixture);
        }
    }

    deleteRelatedDimension(dimensionId){
        const {fixtureId} = this.props.params;
        const {lang} = this.props;
        if(fixtureId && !isNaN(parseInt(fixtureId))){
            relatedApi.deleteRelatedDimension({fixtureId,dimensionId}).then(({request,body}) => {
                message.success(lang.deletedSuccessfully);
            }).then(() => {
                this.getRelatedData();
            }).catch(err => {
                this.props.setError(err);
            });
        }else{
            message.error(lang.noSelectedFixture);
        }
    }

    getRelatedData(){
        const {fixtureId} = this.props.params;
        if(fixtureId && !isNaN(parseInt(fixtureId))){
            relatedApi.getRelatedData(fixtureId).then(({request,body}) => {
                this.setState({
                    relatedData: body
                });
            }).catch(err => {
                this.props.setError(err);
            });
        }else{
            const {lang} = this.props;
            message.error(lang.noSelectedFixture);
        }
    }
}

export default reduxUtility.connectComponent({
    component: RelatedDimensionPage,
    stateProps: [
        'lang',
        'groups'
    ],
    actionProps: [
        'setError',
        'listGroupsRequest'
    ]
});