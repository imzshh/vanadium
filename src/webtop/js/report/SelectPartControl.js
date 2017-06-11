/**
 * Created by benyue.liu on 2017/4/26.
 */
import React, {Component} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Button,Icon,message} from 'antd';

import SelectPartModal from '../components/SelectPartModal';

class SelectPartControl extends Component {

    constructor(props){
        super(props);
        this.state = {
            modalVisible: false
        }
    }

    render(){
        const {lang} = this.props;
        const {modalVisible} = this.state;
        let btnTitle = this.parsePart() || lang.selectPart;
        return (
            <div>
                <SelectPartModal title={lang.part} visible={modalVisible}
                                 onHide={this.handleHideModal.bind(this)} onSelected={this.handleSelectedPart.bind(this)}/>
                <Button style={{position: 'relative'}} onClick={this.handleShowModalClick.bind(this)}>
                    {btnTitle}
                </Button>
                <span className="v-report-delete-btn" onClick={this.handleCancelPartId.bind(this)}><Icon type="close-circle-o" /></span>
            </div>
        )
    }

    componentDidMount(){
        const {listPartsRequest,parts} = this.props;
        this.isMountedFlag = true;
        if(!parts || !parts.count()){
            listPartsRequest && listPartsRequest();
        }
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    parsePart(){
        const {parts,value} = this.props;
        if(!value || !parts || !parts.count()){
            return null;
        }
        let partName = '';
        parts.forEach(part => {
            if(value == part.get('id')){
                partName = part.get('code') || part.get('name');
            }
        });
        return partName;
    }

    handleHideModal(){
        this.setState({
            modalVisible: false
        });
    }

    handleShowModalClick(){
        this.setState({
            modalVisible: true
        });
    }

    handleSelectedPart(value){
        this.setState({
            modalVisible: false
        },() => {
            const {onChange} = this.props;
            onChange && onChange(value);
        });
    }

    handleCancelPartId(){
        const {onChange} = this.props;
        onChange && onChange('');
    }
}

export default reduxUtility.connectComponent({
    component: SelectPartControl,
    stateProps: [
        'lang',
        'parts'
    ],
    actionProps: [
        'setError',
        'listPartsRequest'
    ]
});