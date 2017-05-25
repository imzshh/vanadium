/**
 * Created by benyue.liu on 2017/4/18.
 */
import React, {Component, PropTypes} from 'react';
import * as objectUtility from '../../utilities/objectUtility';

class ImageControl extends Component {

    render() {
        const {selected,componentState} = this.props;
        const {top,left,width,height,imageData = '',zIndex} = objectUtility.integratedReportComponentData(this.props);
        let defaultStyle = {position: 'absolute',top,left,width,height,zIndex,overflow: 'hidden'};
        if(selected){
            defaultStyle = Object.assign(defaultStyle,{zIndex: 100});
        }
        const imgClassName = componentState == 'view' ? 'v-report-image' : 'v-report-image v-cursor-move';
        const divClassName = componentState == 'view' ? 'v-report-image v-report-image-text' : 'v-report-image v-report-image-text v-cursor-move';
        return <div style={defaultStyle} onMouseDown={this.handleSelectCurrentImageComponent.bind(this)}>
            {
                imageData ? <img src={imageData} alt="No image selected" width={defaultStyle.width}
                                 height={defaultStyle.height} className={imgClassName}/> :
                    <div className={divClassName}>
                        <div className="v-report-image-center">No image selected</div>
                    </div>
            }
        </div>
    }

    componentDidMount(){
        const {componentState,onLoaded} = this.props;
        if(componentState == "export"){
            onLoaded && onLoaded();
        }
    }

    handleSelectCurrentImageComponent(e){
        e = e || window.event;
        const {onSet,component,index} = this.props;
        onSet && onSet(e,component,index);
    }
}

module.exports = ImageControl;