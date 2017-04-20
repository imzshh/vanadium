/**
 * Created by benyue.liu on 2017/4/20.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import FontTypeModal from '../components/FontTypeModal';
import {Button} from 'antd';

class FontTypeControl extends Component {

    constructor(props){
        super(props);
        this.state = {
            textSetModalVisible: false
        };
    }

    render(){
        const {lang,value} = this.props;
        const {textSetModalVisible} = this.state;
        return (
            <Button style={{position: 'relative'}} onClick={this.handleOpenTextSettingModal.bind(this)}>
                {lang.fontType}
                <FontTypeModal visible={textSetModalVisible} data={value}
                               onShowModal={this.handleHideFontTypeModal.bind(this)} onChange={this.handleFontTypeChange.bind(this)}/>
            </Button>
        )
    }

    handleOpenTextSettingModal(){
       this.setState({
           textSetModalVisible: true
       });
    }

    handleHideFontTypeModal(){
        this.setState({
            textSetModalVisible: false
        });
    }

    handleFontTypeChange(value){
        const {onChange} = this.props;
        onChange && onChange(value);
    }
}

export default reduxUtility.connectComponent({
    component: FontTypeControl,
    stateProps: [
        'lang'
    ],
    actionProps: []
});