/**
 * Created by benyue.liu on 2017/4/18.
 */
import React, {Component, PropTypes} from 'react';

function integratedImageData(component) {
    const {componentConfig} = component;
    const {top,left,width,height,imageData} = componentConfig || {};
    const imageConfig = {
        top,
        left,
        width: width || 200,
        height: height || 200,
        imageData: imageData || '',
    };
    return Object.assign({},component,{componentConfig: imageConfig});
}

class ImageControl extends Component {

    render() {
        const {component,zIndex,componentState} = this.props;
        const {componentConfig} = integratedImageData(component);
        const {top,left,width,height,imageData = ''} = componentConfig || {};
        let defaultStyle = {position: 'absolute',top,left,width,height};
        if(zIndex){
            defaultStyle = Object.assign(defaultStyle,{zIndex: zIndex});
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
        const {component,index,onInitSet} = this.props;
        const imageData = integratedImageData(component);
        onInitSet && onInitSet(imageData,index);
    }

    handleSelectCurrentImageComponent(){
        const {onSet,component,index} = this.props;
        const imageData = integratedImageData(component);
        onSet && onSet(imageData,index);
    }
}

module.exports = ImageControl;